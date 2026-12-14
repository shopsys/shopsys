<?php

declare(strict_types=1);

namespace Tests\App\Functional\Model\SearchSynonym;

use PHPUnit\Framework\Attributes\DataProvider;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\SearchSynonym\Import\SearchSynonymGroupCsvImporter;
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

        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(Domain::FIRST_DOMAIN_ID, $csvContent);

        $this->assertSame([], $importResult->getErrors());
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
        $importResult = $this->searchSynonymGroupCsvImporter->importCsvContent(Domain::FIRST_DOMAIN_ID, "2,5 l;2.5 l;2,5 litru\n");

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
        );

        $this->assertCount(3, $importResult->getErrors());
        $this->assertStringContainsString('#2:', $importResult->getErrors()[0]);
        $this->assertStringContainsString('#3:', $importResult->getErrors()[1]);
        $this->assertStringContainsString('#4:', $importResult->getErrors()[2]);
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
        );

        $this->assertCount(1, $importResult->getErrors());
        $this->assertStringContainsString('#1:', $importResult->getErrors()[0]);
        $this->assertSame(1, $importResult->getExtendedCount());
        $this->assertSame(
            ['pračka', 'automatická pračka', 'pračička'],
            $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain(Domain::FIRST_DOMAIN_ID)[$washingMachineGroup->getId()],
        );
    }

    /**
     * @param string[] $phrases
     */
    private function createSearchSynonymGroup(array $phrases): SearchSynonymGroup
    {
        $searchSynonymGroupData = $this->searchSynonymGroupDataFactory->create();
        $searchSynonymGroupData->domainId = Domain::FIRST_DOMAIN_ID;
        $searchSynonymGroupData->phrases = $phrases;

        return $this->searchSynonymGroupFacade->create($searchSynonymGroupData);
    }
}
