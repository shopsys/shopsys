<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym\Import;

use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\Csv\CsvHelper;
use Shopsys\FrameworkBundle\Component\FileUpload\FileUpload;
use Shopsys\FrameworkBundle\Component\UploadedFile\UploadedFileData;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupDataFactory;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupFacade;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymPhraseHelper;
use Throwable;
use UConverter;

/**
 * Imports the CSV of the export: one row per group with its phrases in columns, no header row
 */
class SearchSynonymGroupCsvImporter
{
    protected const string UTF8_BOM = "\xEF\xBB\xBF";

    public function __construct(
        protected readonly FileUpload $fileUpload,
        protected readonly SearchSynonymGroupFacade $searchSynonymGroupFacade,
        protected readonly SearchSynonymGroupDataFactory $searchSynonymGroupDataFactory,
        protected readonly SearchSynonymGroupImportModeEnum $searchSynonymGroupImportModeEnum,
    ) {
    }

    public function import(
        int $domainId,
        UploadedFileData $uploadedFileData,
        string $mode,
    ): SearchSynonymGroupImportResult {
        try {
            $fileContent = $this->fileUpload->getTemporaryFileContent(array_first($uploadedFileData->uploadedFiles));
        } catch (Throwable) {
            $importResult = $this->createImportResult();
            $importResult->addError(1, t('Cannot read file.'));

            return $importResult;
        }

        return $this->importCsvContent($domainId, $fileContent, $mode);
    }

    /**
     * Smart update: a row creates a new group, or adds its missing phrases to the only existing group that has any of its phrases.
     * Invalid rows are reported as warnings and skipped, the valid ones are saved.
     *
     * Replace all: the rows replace all groups of the domain, nothing is replaced when any row is invalid,
     * as a skipped row would delete its group from the domain.
     */
    public function importCsvContent(int $domainId, string $fileContent, string $mode): SearchSynonymGroupImportResult
    {
        $this->searchSynonymGroupImportModeEnum->validateCase($mode);
        $isReplaceAll = $mode === SearchSynonymGroupImportModeEnum::REPLACE_ALL;

        $importResult = $this->createImportResult();
        $phrasesIndexedByLineNumber = $this->getPhrasesIndexedByLineNumber($fileContent, $importResult);

        if ($importResult->hasErrors()) {
            return $importResult;
        }

        $addLineProblem = $isReplaceAll ? $importResult->addError(...) : $importResult->addWarning(...);
        $groupIdsIndexedByPhrase = $isReplaceAll ? [] : $this->getGroupIdsIndexedByPhrase($domainId);
        $lineNumbersIndexedByPhrase = [];
        $newSearchSynonymGroupsData = [];
        $phrasesToAddIndexedByGroupId = [];

        foreach ($phrasesIndexedByLineNumber as $lineNumber => $phrases) {
            if (count($phrases) < 2) {
                $addLineProblem($lineNumber, t('Please enter at least two different phrases'));

                continue;
            }

            $phrasesInPreviousLines = array_values(array_intersect($phrases, array_keys($lineNumbersIndexedByPhrase)));

            if ($phrasesInPreviousLines !== []) {
                $addLineProblem($lineNumber, t('Already on line {{ line }}: {{ phrases }}', [
                    '{{ phrases }}' => $this->formatPhrases($phrasesInPreviousLines),
                    '{{ line }}' => $lineNumbersIndexedByPhrase[$phrasesInPreviousLines[0]],
                ]));

                continue;
            }

            $hitGroupIds = array_values(array_unique(array_intersect_key($groupIdsIndexedByPhrase, array_flip($phrases))));

            if (count($hitGroupIds) > 1) {
                $addLineProblem($lineNumber, t('The phrases are in more existing synonym groups, merge the groups in the administration first.'));

                continue;
            }

            $lineNumbersIndexedByPhrase += array_fill_keys($phrases, $lineNumber);

            if ($hitGroupIds === []) {
                $searchSynonymGroupData = $this->searchSynonymGroupDataFactory->create();
                $searchSynonymGroupData->domainId = $domainId;
                $searchSynonymGroupData->phrases = $phrases;
                $newSearchSynonymGroupsData[] = $searchSynonymGroupData;

                continue;
            }

            // more lines can extend the same group, they cannot share a phrase, so their missing phrases are only appended
            $missingPhrases = array_values(array_filter($phrases, static fn (string $phrase) => !array_key_exists($phrase, $groupIdsIndexedByPhrase)));

            if ($missingPhrases !== []) {
                $phrasesToAddIndexedByGroupId[$hitGroupIds[0]] = [...($phrasesToAddIndexedByGroupId[$hitGroupIds[0]] ?? []), ...$missingPhrases];
            }
        }

        if ($isReplaceAll) {
            $this->replaceGroups($importResult, $domainId, $newSearchSynonymGroupsData);
        } elseif ($newSearchSynonymGroupsData !== [] || $phrasesToAddIndexedByGroupId !== []) {
            $this->searchSynonymGroupFacade->createAndExtendGroups($domainId, $newSearchSynonymGroupsData, $phrasesToAddIndexedByGroupId);
            $importResult->setCounts(count($newSearchSynonymGroupsData), count($phrasesToAddIndexedByGroupId));
        }

        return $importResult;
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupData[] $newSearchSynonymGroupsData
     */
    protected function replaceGroups(
        SearchSynonymGroupImportResult $importResult,
        int $domainId,
        array $newSearchSynonymGroupsData,
    ): void {
        if ($importResult->hasErrors()) {
            return;
        }

        $this->searchSynonymGroupFacade->replaceGroups($domainId, $newSearchSynonymGroupsData);
        $importResult->setCounts(count($newSearchSynonymGroupsData), 0);
    }

    /**
     * @return array<int, string[]> normalized phrases of the non-empty lines indexed by the line number,
     * a file that cannot be imported is reported as an error of the import result
     */
    protected function getPhrasesIndexedByLineNumber(
        string $fileContent,
        SearchSynonymGroupImportResult $importResult,
    ): array {
        $fileContent = $this->convertToUtf8($fileContent);

        if ($fileContent === false) {
            $importResult->addError(1, t('The file is not in the UTF-8 or Windows-1250 encoding, save it as CSV UTF-8.'));

            return [];
        }

        if (str_starts_with($fileContent, static::UTF8_BOM)) {
            $fileContent = substr($fileContent, strlen(static::UTF8_BOM));
        }

        $delimiter = $this->guessDelimiter($fileContent);
        $phrasesIndexedByLineNumber = [];

        foreach (preg_split('/\R/u', $fileContent) as $index => $line) {
            $values = array_map(
                static fn (?string $value): string => CsvHelper::unescapeFormula($value ?? ''),
                str_getcsv($line, $delimiter, '"', ''),
            );
            $phrases = ExtendedClassNameResolver::resolve(SearchSynonymPhraseHelper::class)::normalizePhrases($values);

            if ($phrases !== []) {
                $phrasesIndexedByLineNumber[$index + 1] = $phrases;
            }
        }

        if ($phrasesIndexedByLineNumber === []) {
            $importResult->addError(1, t('The file contains no synonym groups.'));
        }

        return $phrasesIndexedByLineNumber;
    }

    /**
     * Spreadsheet software saves the "CSV" format in Windows-1250 in the Czech and Slovak locale, only "CSV UTF-8" is in UTF-8.
     * Other single-byte encodings cannot be told from Windows-1250, but UTF-16, UTF-32 and binary files can be rejected.
     */
    protected function convertToUtf8(string $fileContent): string|false
    {
        if (str_contains($fileContent, "\0")) {
            return false;
        }

        if (mb_check_encoding($fileContent, 'UTF-8')) {
            return $fileContent;
        }

        if (preg_match('/[\x81\x83\x88\x90\x98]/', $fileContent) === 1) {
            return false;
        }

        return UConverter::transcode($fileContent, 'UTF-8', 'windows-1250');
    }

    /**
     * The export uses a comma, a semicolon is used by spreadsheet software in locales with the decimal comma,
     * so a semicolon anywhere in the file wins over the commas that can be part of the phrases (e.g. "2,5 l")
     */
    protected function guessDelimiter(string $fileContent): string
    {
        return str_contains($fileContent, ';') ? ';' : ',';
    }

    /**
     * @return array<string, int>
     */
    protected function getGroupIdsIndexedByPhrase(int $domainId): array
    {
        $groupIdsIndexedByPhrase = [];

        foreach ($this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain($domainId) as $searchSynonymGroupId => $phrases) {
            $groupIdsIndexedByPhrase += array_fill_keys($phrases, $searchSynonymGroupId);
        }

        return $groupIdsIndexedByPhrase;
    }

    protected function createImportResult(): SearchSynonymGroupImportResult
    {
        return new SearchSynonymGroupImportResult();
    }

    /**
     * @param string[] $phrases
     */
    protected function formatPhrases(array $phrases): string
    {
        return '"' . implode('", "', $phrases) . '"';
    }
}
