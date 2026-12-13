<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Elasticsearch;

use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchCannotReadDefinitionFileException;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchInvalidJsonInDefinitionFileException;

class IndexDefinition
{
    /**
     * @var array<string, mixed>|null
     */
    protected ?array $definition = null;

    public function __construct(
        protected readonly string $indexName,
        protected readonly string $definitionsDirectory,
        protected readonly string $indexPrefix,
        protected readonly int $domainId,
        protected readonly IndexDefinitionModifier $indexDefinitionModifier,
    ) {
    }

    /**
     * The definition is loaded only once, so a migration works with a single state of the data the definition depends on
     * (e.g. search synonyms) even when the data change during the migration
     */
    public function getDefinition(): array
    {
        if ($this->definition !== null) {
            return $this->definition;
        }

        $decodedDefinition = json_decode($this->getDefinitionFileContent(), true);

        if ($decodedDefinition === null) {
            throw new ElasticsearchInvalidJsonInDefinitionFileException(
                $this->getIndexName(),
                $this->getDefinitionFilepath(),
            );
        }

        $this->definition = $this->indexDefinitionModifier->modifyDefinition($decodedDefinition, $this->getDomainId());

        return $this->definition;
    }

    protected function getDefinitionFilepath(): string
    {
        return $this->definitionsDirectory . $this->getIndexName() . '/' . $this->getDomainId() . '.json';
    }

    protected function getDefinitionFileContent(): string
    {
        $definitionFilepath = $this->getDefinitionFilepath();

        if (!is_readable($definitionFilepath)) {
            throw new ElasticsearchCannotReadDefinitionFileException($definitionFilepath);
        }

        return file_get_contents($definitionFilepath);
    }

    protected function getDocumentDefinitionVersion(): string
    {
        return $this->getDefinition()
            |> serialize(...)
            |> md5(...);
    }

    public function getVersionedIndexName(): string
    {
        return sprintf('%s_%s', $this->getIndexAlias(), $this->getDocumentDefinitionVersion());
    }

    /**
     * Whether the given concrete Elasticsearch index name is one of the versions of this index,
     * regardless of the mapping hash it was created with (e.g. before or during a migration)
     */
    public function isVersionedIndexNameOf(string $indexName): bool
    {
        return str_starts_with($indexName, $this->getIndexAlias() . '_');
    }

    public function getIndexAlias(): string
    {
        if ($this->indexPrefix === '') {
            return sprintf('%s_%s', $this->getIndexName(), $this->getDomainId());
        }

        return sprintf('%s_%s_%s', $this->indexPrefix, $this->getIndexName(), $this->getDomainId());
    }

    public function getIndexName(): string
    {
        return $this->indexName;
    }

    public function getDomainId(): int
    {
        return $this->domainId;
    }
}
