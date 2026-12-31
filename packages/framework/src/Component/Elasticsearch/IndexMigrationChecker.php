<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Elasticsearch;

class IndexMigrationChecker
{
    public function __construct(
        protected readonly IndexDefinitionLoader $indexDefinitionLoader,
        protected readonly IndexFacade $indexFacade,
    ) {
    }

    /**
     * The index waits for a migration when its current definition (e.g. with changed search synonyms) differs from the definition of the existing index
     */
    public function isMigrationPending(string $indexName, int $domainId): bool
    {
        return !$this->indexFacade->isIndexUpToDate($this->indexDefinitionLoader->getIndexDefinition($indexName, $domainId));
    }
}
