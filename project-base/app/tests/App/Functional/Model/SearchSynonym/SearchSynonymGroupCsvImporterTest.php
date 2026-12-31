<?php

declare(strict_types=1);

namespace Tests\App\Functional\Model\SearchSynonym;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\HttpFoundation\CsvResponse;
use Shopsys\FrameworkBundle\Model\SearchSynonym\Import\SearchSynonymGroupCsvImporter;
use Shopsys\FrameworkBundle\Model\SearchSynonym\Import\SearchSynonymGroupImportModeEnum;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroup;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupDataFactory;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupFacade;
use Tests\App\Test\TransactionFunctionalTestCase;

class SearchSynonymGroupCsvImporterTest extends TransactionFunctionalTestCase
{
    /**
     * @inject
     */
    private SearchSynonymGroupCsvImporter $searchSynonymGroupCsvImporter;

    /**
     * @inject
     */
    private SearchSynonymGroupFacade $searchSynonymGroupFacade;

    /**
     * @inject
     */
    private SearchSynonymGroupDataFactory $searchSynonymGroupDataFactory;

    #[DataProvider('csvContentDataProvider')]
    public function testRowsCreateNewGroupsAndExtendExistingGroups(string $csvContent): void
    {
        $fridgeGroup = $this->createSearchSynonymGroup(['lednička', 'chladnička']);

        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(Domain::FIRST_DOMAIN_ID, $csvContent, SearchSynonymGroupImportModeEnum::SMART_UPDATE);

        $this->assertSame([], $importResult->getErrors());
        $this->assertSame([], $importResult->getWarnings());
        $this->assertSame(1, $importResult->getCreatedCount());
        $this->assertSame(1, $importResult->getExtendedCount());

        $phrasesIndexedByGroupId = $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID);
        $this->assertSame(['lednička', 'chladnička', 'chladicí box'], $phrasesIndexedByGroupId[$fridgeGroup->getId()]);
        $this->assertContains(['pračka', 'automatická pračka'], $phrasesIndexedByGroupId);
    }

    /**
     * @return iterable<string, array{csvContent: string}>
     */
    public static function csvContentDataProvider(): iterable
    {
        yield 'semicolon' => [
            'csvContent' => "Chladnička;\"chladicí box\"\npračka;automatická pračka\n",
        ];

        yield 'comma, BOM and empty lines as written by spreadsheet software' => [
            'csvContent' => "\xEF\xBB\xBFchladnička,chladicí box,\r\n\r\npračka,automatická pračka,\r\n",
        ];
    }

    public function testSemicolonIsTheDelimiterWhenPhrasesContainDecimalCommas(): void
    {
        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(Domain::FIRST_DOMAIN_ID, "2,5 l;2.5 l;2,5 litru\n", SearchSynonymGroupImportModeEnum::SMART_UPDATE);

        $this->assertSame([], $importResult->getErrors());
        $this->assertContains(['2,5 l', '2.5 l', '2,5 litru'], $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID));
    }

    public function testInvalidRowsAreSkippedAndValidRowsAreSaved(): void
    {
        $this->createSearchSynonymGroup(['lednička', 'chladnička']);
        $this->createSearchSynonymGroup(['pračka', 'automatická pračka']);
        $phrasesBeforeImport = $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID);

        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(
            Domain::FIRST_DOMAIN_ID,
            "mikrovlnka;mikrovlnná trouba\nmyčka\nlednička;pračka\nmikrovlnka;mikrovlnná\n",
            SearchSynonymGroupImportModeEnum::SMART_UPDATE,
        );

        $this->assertSame([], $importResult->getErrors());
        $this->assertCount(3, $importResult->getWarnings());
        $this->assertStringContainsString('#2:', $importResult->getWarnings()[0]);
        $this->assertStringContainsString('#3:', $importResult->getWarnings()[1]);
        $this->assertStringContainsString('#4:', $importResult->getWarnings()[2]);
        $this->assertSame(1, $importResult->getCreatedCount());
        $this->assertSame(0, $importResult->getExtendedCount());

        $phrasesIndexedByGroupId = $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID);
        $this->assertSame($phrasesBeforeImport, array_intersect_key($phrasesIndexedByGroupId, $phrasesBeforeImport));
        $this->assertSame([['mikrovlnka', 'mikrovlnná trouba']], array_values(array_diff_key($phrasesIndexedByGroupId, $phrasesBeforeImport)));
    }

    public function testPhrasesOfSkippedLineHittingMoreGroupsCanBeUsedOnLaterLines(): void
    {
        $this->createSearchSynonymGroup(['lednička', 'chladnička']);
        $washingMachineGroup = $this->createSearchSynonymGroup(['pračka', 'automatická pračka']);

        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(
            Domain::FIRST_DOMAIN_ID,
            "lednička;pračka\npračka;pračička\n",
            SearchSynonymGroupImportModeEnum::SMART_UPDATE,
        );

        $this->assertCount(1, $importResult->getWarnings());
        $this->assertStringContainsString('#1:', $importResult->getWarnings()[0]);
        $this->assertSame(1, $importResult->getExtendedCount());
        $this->assertSame(
            ['pračka', 'automatická pračka', 'pračička'],
            $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID)[$washingMachineGroup->getId()],
        );
    }

    #[Group('multidomain')]
    public function testReplaceAllReplacesGroupsOfTheDomainOnly(): void
    {
        $this->createSearchSynonymGroup(['lednička', 'chladnička']);
        $this->createSearchSynonymGroup(['pračka', 'automatická pračka']);
        $this->createSearchSynonymGroup(['lednička', 'chladnička'], Domain::SECOND_DOMAIN_ID);
        $phrasesOfSecondDomainBeforeImport = $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::SECOND_DOMAIN_ID);

        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(
            Domain::FIRST_DOMAIN_ID,
            "lednička;lednice\ntelevize;televizor\n",
            SearchSynonymGroupImportModeEnum::REPLACE_ALL,
        );

        $this->assertSame([], $importResult->getErrors());
        $this->assertSame(2, $importResult->getCreatedCount());
        $this->assertSame(
            [['lednička', 'lednice'], ['televize', 'televizor']],
            array_values($this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID)),
        );
        $this->assertSame($phrasesOfSecondDomainBeforeImport, $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::SECOND_DOMAIN_ID));
    }

    /**
     * @return iterable<string, array{csvContent: string}>
     */
    public static function invalidReplaceAllCsvContentDataProvider(): iterable
    {
        yield 'invalid row' => [
            'csvContent' => "televize;televizor\nmyčka\n",
        ];
    }

    #[DataProvider('invalidReplaceAllCsvContentDataProvider')]
    public function testReplaceAllReplacesNothingWhenTheFileIsInvalid(string $csvContent): void
    {
        $this->createSearchSynonymGroup(['lednička', 'chladnička']);
        $phrasesBeforeImport = $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID);

        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(
            Domain::FIRST_DOMAIN_ID,
            $csvContent,
            SearchSynonymGroupImportModeEnum::REPLACE_ALL,
        );

        $this->assertCount(1, $importResult->getErrors());
        $this->assertSame($phrasesBeforeImport, $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID));
    }

    /**
     * @return iterable<string, array{mode: string}>
     */
    public static function importModeDataProvider(): iterable
    {
        yield 'smart update' => [
            'mode' => SearchSynonymGroupImportModeEnum::SMART_UPDATE,
        ];

        yield 'replace all' => [
            'mode' => SearchSynonymGroupImportModeEnum::REPLACE_ALL,
        ];
    }

    #[DataProvider('importModeDataProvider')]
    public function testFileWithoutSynonymGroupsIsRejected(string $mode): void
    {
        $this->createSearchSynonymGroup(['lednička', 'chladnička']);
        $phrasesBeforeImport = $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID);

        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(Domain::FIRST_DOMAIN_ID, "\n\n", $mode);

        $this->assertCount(1, $importResult->getErrors());
        $this->assertSame($phrasesBeforeImport, $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID));
    }

    public function testFileInWindows1250IsImported(): void
    {
        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(
            Domain::FIRST_DOMAIN_ID,
            "ledni\xE8ka;chladni\xE8ka\n\x9E\xE1ba;\xF8e\xF8icha\n",
            SearchSynonymGroupImportModeEnum::SMART_UPDATE,
        );

        $this->assertSame([], $importResult->getErrors());
        $this->assertSame(2, $importResult->getCreatedCount());

        $phrasesIndexedByGroupId = $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID);
        $this->assertContains(['lednička', 'chladnička'], $phrasesIndexedByGroupId);
        $this->assertContains(['žába', 'řeřicha'], $phrasesIndexedByGroupId);
    }

    #[DataProvider('unsupportedEncodingCsvContentDataProvider')]
    public function testFileInUnsupportedEncodingIsRejected(string $csvContent): void
    {
        $phrasesBeforeImport = $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID);

        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(Domain::FIRST_DOMAIN_ID, $csvContent, SearchSynonymGroupImportModeEnum::SMART_UPDATE);

        $this->assertCount(1, $importResult->getErrors());
        $this->assertSame($phrasesBeforeImport, $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID));
    }

    /**
     * @return iterable<string, array{csvContent: string}>
     */
    public static function unsupportedEncodingCsvContentDataProvider(): iterable
    {
        yield 'UTF-16 with BOM' => [
            'csvContent' => "\xFF\xFE" . mb_convert_encoding("lednička;chladnička\n", 'UTF-16LE', 'UTF-8'),
        ];

        yield 'UTF-16 without BOM and with ASCII characters only' => [
            'csvContent' => mb_convert_encoding("ledni;chladni\n", 'UTF-16LE', 'UTF-8'),
        ];

        yield 'byte that is not defined in Windows-1250' => [
            'csvContent' => "ledni\x81ka;chladni\x81ka\n",
        ];
    }

    public function testExportedGroupsCanBeImportedBack(): void
    {
        $this->createSearchSynonymGroup(['zkušební fráze', 'testovací fráze']);
        $this->createSearchSynonymGroup(['2,5 l', '2.5 l']);
        $this->createSearchSynonymGroup(['=x', 'a;b', '"tv"']);
        $phrasesBeforeExport = array_values($this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID));
        $exportedCsvContent = new CsvResponse($phrasesBeforeExport, 'search_synonyms.csv', withHeaderRow: false)->getContent();

        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(Domain::FIRST_DOMAIN_ID, $exportedCsvContent, SearchSynonymGroupImportModeEnum::REPLACE_ALL);

        $this->assertSame([], $importResult->getErrors());
        $this->assertSame($phrasesBeforeExport, array_values($this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID)));
    }

    /**
     * @param string[] $phrases
     */
    private function createSearchSynonymGroup(
        array $phrases,
        int $domainId = Domain::FIRST_DOMAIN_ID,
    ): SearchSynonymGroup {
        $searchSynonymGroupData = $this->searchSynonymGroupDataFactory->create();
        $searchSynonymGroupData->domainId = $domainId;
        $searchSynonymGroupData->phrases = $phrases;

        return $this->searchSynonymGroupFacade->create($searchSynonymGroupData);
    }
}
