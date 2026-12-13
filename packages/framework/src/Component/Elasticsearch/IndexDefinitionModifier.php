<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Elasticsearch;

use Doctrine\DBAL\Exception\TableNotFoundException;
use Shopsys\FrameworkBundle\Component\Environment\EnvironmentType;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupFacade;

class IndexDefinitionModifier
{
    public const string SEARCH_SYNONYMS_FILTER_NAME = 'search_synonyms';

    public function __construct(
        protected readonly string $environment,
        protected readonly bool $forceElasticLimit,
        protected readonly SearchSynonymGroupFacade $searchSynonymGroupFacade,
    ) {
    }

    public function modifyDefinition(array $decodedDefinition, int $domainId): array
    {
        if ($this->environment !== EnvironmentType::PRODUCTION || $this->forceElasticLimit) {
            $decodedDefinition['settings']['index']['number_of_shards'] = 1;
            $decodedDefinition['settings']['index']['number_of_replicas'] = 0;
        }

        if (isset($decodedDefinition['settings']['analysis']['filter'][static::SEARCH_SYNONYMS_FILTER_NAME])) {
            $decodedDefinition['settings']['analysis']['filter'][static::SEARCH_SYNONYMS_FILTER_NAME]['synonyms'] = $this->getSearchSynonymRules($domainId);
        }

        return $decodedDefinition;
    }

    /**
     * @return string[] rules in the Solr synonyms format, one group of equivalent phrases per rule
     */
    protected function getSearchSynonymRules(int $domainId): array
    {
        try {
            $phrasesIndexedByGroupId = $this->searchSynonymGroupFacade->getPhrasesIndexedByGroupIdForDomain($domainId);
        } catch (TableNotFoundException) {
            // the deployment migrates the Elasticsearch indexes before the database migrations, so the table can be missing until they run
            return [];
        }

        $rules = [];

        foreach ($phrasesIndexedByGroupId as $phrases) {
            $rules[] = implode(', ', array_map($this->escapeSearchSynonymPhrase(...), $phrases));
        }

        return $rules;
    }

    /**
     * A backslash, comma, "=>" and a leading "#" have a special meaning in the Solr synonyms format, so they are escaped
     * by a backslash; the escaped phrase is then tokenized by each analyzer the same way as the searched text
     */
    protected function escapeSearchSynonymPhrase(string $phrase): string
    {
        return preg_replace('/[\\\\,=#]/u', '\\\\$0', $phrase);
    }
}
