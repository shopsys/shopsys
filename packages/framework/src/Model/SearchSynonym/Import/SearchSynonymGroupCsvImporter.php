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
    ) {
    }

    public function import(int $domainId, UploadedFileData $uploadedFileData): SearchSynonymGroupImportResult
    {
        try {
            $fileContent = $this->fileUpload->getTemporaryFileContent(array_first($uploadedFileData->uploadedFiles));
        } catch (Throwable) {
            $importResult = $this->createImportResult();
            $importResult->addError(1, t('Cannot read file.'));

            return $importResult;
        }

        return $this->importCsvContent($domainId, $fileContent);
    }

    /**
     * A row creates a new group, or adds its missing phrases to the only existing group that has any of its phrases.
     * Invalid rows are reported and skipped, the valid ones are saved.
     */
    public function importCsvContent(int $domainId, string $fileContent): SearchSynonymGroupImportResult
    {
        $importResult = $this->createImportResult();
        $groupIdsIndexedByPhrase = $this->getGroupIdsIndexedByPhrase($domainId);
        $lineNumbersIndexedByPhrase = [];
        $newSearchSynonymGroupsData = [];
        $phrasesToAddIndexedByGroupId = [];

        foreach ($this->getPhrasesIndexedByLineNumber($fileContent) as $lineNumber => $phrases) {
            if (count($phrases) < 2) {
                $importResult->addError($lineNumber, t('Please enter at least two different phrases'));

                continue;
            }

            $phrasesInPreviousLines = array_values(array_intersect($phrases, array_keys($lineNumbersIndexedByPhrase)));

            if ($phrasesInPreviousLines !== []) {
                $importResult->addError($lineNumber, t('Already on line {{ line }}: {{ phrases }}', [
                    '{{ phrases }}' => $this->formatPhrases($phrasesInPreviousLines),
                    '{{ line }}' => $lineNumbersIndexedByPhrase[$phrasesInPreviousLines[0]],
                ]));

                continue;
            }

            $hitGroupIds = array_values(array_unique(array_intersect_key($groupIdsIndexedByPhrase, array_flip($phrases))));

            if (count($hitGroupIds) > 1) {
                $importResult->addError($lineNumber, t('The phrases are in more existing synonym groups, merge the groups in the administration first.'));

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

        if ($newSearchSynonymGroupsData === [] && $phrasesToAddIndexedByGroupId === []) {
            return $importResult;
        }

        $this->searchSynonymGroupFacade->createAndExtendGroups($domainId, $newSearchSynonymGroupsData, $phrasesToAddIndexedByGroupId);
        $importResult->setCounts(count($newSearchSynonymGroupsData), count($phrasesToAddIndexedByGroupId));

        return $importResult;
    }

    /**
     * @return array<int, string[]> normalized phrases of the non-empty lines indexed by the line number
     */
    protected function getPhrasesIndexedByLineNumber(string $fileContent): array
    {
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

        return $phrasesIndexedByLineNumber;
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
