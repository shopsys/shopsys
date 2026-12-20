<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Elasticsearch;

use Elasticsearch\Client;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchBulkUpdateException;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchCreateAliasException;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchCreateIndexException;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchDeleteIndexException;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchIndexAliasAlreadyExistsException;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchMoreThanOneIndexFoundForAliasException;

class IndexRepository
{
    public function __construct(protected readonly Client $elasticsearchClient)
    {
    }

    public function createIndex(IndexDefinition $indexDefinition): void
    {
        $indexName = $indexDefinition->getVersionedIndexName();
        $indexes = $this->elasticsearchClient->indices();

        if ($indexes->exists(['index' => $indexName])) {
            throw new ElasticsearchIndexAliasAlreadyExistsException($indexName);
        }

        $result = $indexes->create([
            'index' => $indexName,
            'body' => $indexDefinition->getDefinition(),
        ]);

        if (isset($result['error'])) {
            throw new ElasticsearchCreateIndexException($indexName, $result['error']);
        }
    }

    public function createAlias(IndexDefinition $indexDefinition): void
    {
        $indexName = $indexDefinition->getVersionedIndexName();
        $indexes = $this->elasticsearchClient->indices();

        $result = $indexes->putAlias([
            'index' => $indexName,
            'name' => $indexDefinition->getIndexAlias(),
        ]);

        if (isset($result['error'])) {
            throw new ElasticsearchCreateAliasException($indexName, $result['error']);
        }
    }

    /**
     * The alias is moved in a single atomic action, so it never points to both indexes,
     * and the move fails when the alias is no longer on the source index (e.g. a concurrent migration has already moved it)
     */
    public function moveAlias(string $sourceIndexName, IndexDefinition $indexDefinition): void
    {
        $indexName = $indexDefinition->getVersionedIndexName();
        $aliasName = $indexDefinition->getIndexAlias();

        $result = $this->elasticsearchClient->indices()->updateAliases([
            'body' => [
                'actions' => [
                    ['remove' => ['index' => $sourceIndexName, 'alias' => $aliasName, 'must_exist' => true]],
                    ['add' => ['index' => $indexName, 'alias' => $aliasName]],
                ],
            ],
        ]);

        if (isset($result['error'])) {
            throw new ElasticsearchCreateAliasException($indexName, $result['error']);
        }
    }

    public function deleteIndexByIndexDefinition(IndexDefinition $indexDefinition): void
    {
        $indexes = $this->elasticsearchClient->indices();

        foreach ($indexes->getAlias() as $indexName => ['aliases' => $aliases]) {
            if (array_key_exists($indexDefinition->getIndexAlias(), $aliases)) {
                $this->deleteIndex($indexName);
            }
        }
    }

    public function deleteIndex(string $indexName): void
    {
        $indexes = $this->elasticsearchClient->indices();

        $result = $indexes->delete([
            'index' => $indexName,
        ]);

        if (isset($result['error'])) {
            throw new ElasticsearchDeleteIndexException($indexName, $result['error']);
        }
    }

    /**
     * @param int[] $ids
     */
    public function deleteIds(string $indexAlias, array $ids): void
    {
        $this->elasticsearchClient->deleteByQuery([
            'index' => $indexAlias,
            'body' => [
                'query' => [
                    'bool' => [
                        'must' => [
                            'ids' => [
                                'values' => $ids,
                            ],
                        ],
                    ],
                ],
            ],
        ]);
    }

    /**
     * @param int[] $keepIds
     */
    public function deleteNotPresent(IndexDefinition $indexDefinition, array $keepIds): void
    {
        $this->elasticsearchClient->deleteByQuery([
            'index' => $indexDefinition->getIndexAlias(),
            'body' => [
                'query' => [
                    'bool' => [
                        'must_not' => [
                            'ids' => [
                                'values' => $keepIds,
                            ],
                        ],
                    ],
                ],
            ],
        ]);
    }

    public function bulkUpdate(string $indexAlias, array $data, bool $createIfNotExists = true): void
    {
        $params = ['body' => []];

        foreach ($data as $id => $row) {
            $params['body'][] = [
                'update' => [
                    '_index' => $indexAlias,
                    '_id' => (string)$id,
                ],
            ];

            $params['body'][] = [
                'doc' => $row,
                'doc_as_upsert' => $createIfNotExists,
            ];
        }

        $result = $this->elasticsearchClient->bulk($params);

        if (isset($result['errors']) && $result['errors'] === true) {
            throw new ElasticsearchBulkUpdateException($indexAlias, $result['items']);
        }
    }

    /**
     * @return string[]
     */
    protected function findIndexNamesForAlias(string $aliasName): array
    {
        if (!$this->isAliasCreated($aliasName)) {
            return [];
        }

        $indexes = $this->elasticsearchClient->indices();

        return array_keys($indexes->getAlias(['name' => $aliasName]));
    }

    protected function isAliasCreated(string $aliasName): bool
    {
        $indexes = $this->elasticsearchClient->indices();

        return $indexes->existsAlias(['name' => $aliasName]);
    }

    public function findCurrentIndexNameForAlias(string $aliasName): ?string
    {
        $indexesWithAlias = $this->findIndexNamesForAlias($aliasName);

        if (count($indexesWithAlias) === 0) {
            return null;
        }

        if (count($indexesWithAlias) > 1) {
            throw new ElasticsearchMoreThanOneIndexFoundForAliasException($aliasName, $indexesWithAlias);
        }

        return $indexesWithAlias[0];
    }

    public function reindex(string $sourceIndexName, string $destinationIndexName): void
    {
        // the reindex copies only the documents visible to a search, the latest ones are not until the refresh
        $this->elasticsearchClient->indices()->refresh(['index' => $sourceIndexName]);
        $this->elasticsearchClient->reindex([
            // the copied documents have to be visible to the delete by query of an export waiting for the migration
            'refresh' => true,
            'body' => [
                'source' => [
                    'index' => $sourceIndexName,
                ],
                'dest' => [
                    'index' => $destinationIndexName,
                ],
            ],
        ]);
    }
}
