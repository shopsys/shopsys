<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Component\Elasticsearch;

use Doctrine\DBAL\Driver\Exception as DriverException;
use Doctrine\DBAL\Exception\TableNotFoundException;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Elasticsearch\IndexDefinitionModifier;
use Shopsys\FrameworkBundle\Component\Environment\EnvironmentType;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupFacade;

class IndexDefinitionModifierTest extends TestCase
{
    private const array DEFINITION_WITH_SEARCH_SYNONYMS_FILTER = [
        'settings' => [
            'analysis' => [
                'filter' => [
                    'search_synonyms' => [
                        'type' => 'synonym_graph',
                        'synonyms' => [],
                    ],
                ],
            ],
        ],
    ];

    public function testSearchSynonymsOfTheDomainAreFilledIntoTheSynonymsFilter(): void
    {
        $indexDefinitionModifier = $this->createIndexDefinitionModifier([
            2 => [
                1 => ['lednička', 'chladnička', 'chladicí box'],
                5 => ['tv', 'televize'],
            ],
        ]);

        $modifiedDefinition = $indexDefinitionModifier->modifyDefinition(self::DEFINITION_WITH_SEARCH_SYNONYMS_FILTER, 2);

        $this->assertSame(
            ['lednička, chladnička, chladicí box', 'tv, televize'],
            $modifiedDefinition['settings']['analysis']['filter']['search_synonyms']['synonyms'],
        );
    }

    public function testCharactersWithSpecialMeaningInSynonymRulesAreEscaped(): void
    {
        $indexDefinitionModifier = $this->createIndexDefinitionModifier([
            1 => [
                1 => ['#lednička', '2,5 l', 'box => chladicí', 'ac\\dc'],
            ],
        ]);

        $modifiedDefinition = $indexDefinitionModifier->modifyDefinition(self::DEFINITION_WITH_SEARCH_SYNONYMS_FILTER, 1);

        $this->assertSame(
            ['\\#lednička, 2\\,5 l, box \\=> chladicí, ac\\\\dc'],
            $modifiedDefinition['settings']['analysis']['filter']['search_synonyms']['synonyms'],
        );
    }

    public function testSynonymsFilterIsEmptyWhenTheSynonymsTableDoesNotExistYet(): void
    {
        $searchSynonymGroupFacadeStub = $this->createStub(SearchSynonymGroupFacade::class);
        $searchSynonymGroupFacadeStub->method('getPhrasesIndexedByGroupIdForDomain')->willThrowException(
            new TableNotFoundException($this->createStub(DriverException::class), null),
        );
        $indexDefinitionModifier = new IndexDefinitionModifier(EnvironmentType::PRODUCTION, false, $searchSynonymGroupFacadeStub);

        $modifiedDefinition = $indexDefinitionModifier->modifyDefinition(self::DEFINITION_WITH_SEARCH_SYNONYMS_FILTER, 1);

        $this->assertSame([], $modifiedDefinition['settings']['analysis']['filter']['search_synonyms']['synonyms']);
    }

    /**
     * @param array<int, array<int, string[]>> $searchSynonymPhrasesIndexedByDomainIdAndGroupId
     */
    private function createIndexDefinitionModifier(
        array $searchSynonymPhrasesIndexedByDomainIdAndGroupId,
    ): IndexDefinitionModifier {
        $searchSynonymGroupFacadeStub = $this->createStub(SearchSynonymGroupFacade::class);
        $searchSynonymGroupFacadeStub->method('getPhrasesIndexedByGroupIdForDomain')->willReturnCallback(
            static fn (int $domainId) => $searchSynonymPhrasesIndexedByDomainIdAndGroupId[$domainId] ?? [],
        );

        return new IndexDefinitionModifier(EnvironmentType::PRODUCTION, false, $searchSynonymGroupFacadeStub);
    }
}
