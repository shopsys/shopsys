<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Elasticsearch;

use Doctrine\ORM\EntityManagerInterface;
use Shopsys\FrameworkBundle\Component\Console\ProgressBarFactory;
use Shopsys\FrameworkBundle\Component\Doctrine\SqlLoggerFacade;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchIndexAliasAlreadyExistsException;
use Shopsys\FrameworkBundle\Component\Elasticsearch\Exception\ElasticsearchIndexAliasNotFoundException;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\SharedLockInterface;

class IndexFacade
{
    public const string LOCK_RESOURCE_PREFIX = 'elasticsearch_index_';

    public function __construct(
        protected readonly IndexRepository $indexRepository,
        protected readonly ProgressBarFactory $progressBarFactory,
        protected readonly SqlLoggerFacade $sqlLoggerFacade,
        protected readonly EntityManagerInterface $entityManager,
        protected readonly LockFactory $lockFactory,
    ) {
    }

    protected function create(IndexDefinition $indexDefinition, OutputInterface $output): void
    {
        $output->writeln(sprintf(
            'Creating index "%s" on domain "%s"',
            $indexDefinition->getIndexName(),
            $indexDefinition->getDomainId(),
        ));

        $alias = $indexDefinition->getIndexAlias();
        $existingIndexName = $this->resolveExistingIndexName($indexDefinition);

        if ($existingIndexName === null) {
            $output->writeln(sprintf('Alias "%s" does not exist', $alias));
        } elseif ($existingIndexName !== $indexDefinition->getVersionedIndexName()) {
            throw new ElasticsearchIndexAliasAlreadyExistsException(sprintf(
                'There is an index for alias "%s" already. You have to migrate it first due to different definition.',
                $alias,
            ));
        }

        $this->createIndexWhenNeeded($indexDefinition, $output);
        $this->createAlias($indexDefinition, $output);
    }

    public function delete(IndexDefinition $indexDefinition, OutputInterface $output): void
    {
        $output->writeln(sprintf(
            'Deleting index "%s" on domain "%s"',
            $indexDefinition->getIndexName(),
            $indexDefinition->getDomainId(),
        ));

        $this->indexRepository->deleteIndexByIndexDefinition($indexDefinition);
    }

    public function export(AbstractIndex $index, IndexDefinition $indexDefinition, OutputInterface $output): void
    {
        $output->writeln(sprintf(
            'Exporting data of "%s" on domain "%s"',
            $indexDefinition->getIndexName(),
            $indexDefinition->getDomainId(),
        ));

        $this->createIndexWhenNoAliasFound($indexDefinition, $output);

        if (!$this->isIndexUpToDate($indexDefinition)) {
            $this->migrate($indexDefinition, $output);
        }

        $this->sqlLoggerFacade->temporarilyDisableLogging();

        try {
            $domainId = $indexDefinition->getDomainId();
            $progressBar = $this->progressBarFactory->create(
                $output,
                $index->getTotalCount($indexDefinition->getDomainId()),
            );

            $exportedIds = [];
            $lastProcessedId = 0;

            do {
                $currentBatchSize = $this->runWithSharedLock(
                    $indexDefinition,
                    function () use ($index, $indexDefinition, $domainId, $progressBar, &$exportedIds, &$lastProcessedId): int {
                        // detach objects from manager to prevent memory leaks
                        $this->entityManager->clear();
                        $currentBatchData = $index->getExportDataForBatch(
                            $domainId,
                            $lastProcessedId,
                            $index->getExportBatchSize(),
                        );
                        $currentBatchSize = count($currentBatchData);

                        if ($currentBatchSize === 0) {
                            return 0;
                        }

                        $this->indexRepository->bulkUpdate($indexDefinition->getIndexAlias(), $currentBatchData);
                        $progressBar->advance($currentBatchSize);

                        $exportedIds = array_merge($exportedIds, array_keys($currentBatchData));
                        $lastProcessedId = array_key_last($currentBatchData);

                        return $currentBatchSize;
                    },
                );
            } while ($currentBatchSize >= $index->getExportBatchSize());

            $this->runWithSharedLock(
                $indexDefinition,
                fn () => $this->indexRepository->deleteNotPresent($indexDefinition, $exportedIds),
            );

            $progressBar->finish();
            $output->writeln('');
        } finally {
            $this->sqlLoggerFacade->reenableLogging();
        }
    }

    public function exportChanged(
        AbstractIndex $index,
        IndexDefinition $indexDefinition,
        OutputInterface $output,
    ): void {
        if (!$index instanceof IndexSupportChangesOnlyInterface) {
            $output->writeln(
                sprintf(
                    'Index "%s" does not support export of only changed rows. Skipping.',
                    $indexDefinition->getIndexName(),
                ),
            );

            return;
        }

        if ($this->resolveExistingIndexName($indexDefinition) === null) {
            throw new ElasticsearchIndexAliasNotFoundException($indexDefinition->getIndexAlias());
        }

        $output->writeln(sprintf(
            'Exporting changed data of "%s" on domain "%s"',
            $indexDefinition->getIndexName(),
            $indexDefinition->getDomainId(),
        ));

        $progressBar = $this->progressBarFactory->create(
            $output,
            $index->getChangedCount($indexDefinition->getDomainId()),
        );

        $lastProcessedId = 0;

        while (true) {
            $changedIdsBatch = $index->getChangedIdsForBatch(
                $indexDefinition->getDomainId(),
                $lastProcessedId,
                $index->getExportBatchSize(),
            );

            if ($changedIdsBatch === []) {
                break;
            }

            $this->exportIds($index, $indexDefinition, $changedIdsBatch);

            $progressBar->advance(count($changedIdsBatch));
            $lastProcessedId = array_last($changedIdsBatch);
        }

        $progressBar->finish();
        $output->writeln('');
    }

    public function migrate(IndexDefinition $indexDefinition, OutputInterface $output): void
    {
        $this->runWithExclusiveLock($indexDefinition, fn () => $this->doMigrate($indexDefinition, $output));
    }

    protected function doMigrate(IndexDefinition $indexDefinition, OutputInterface $output): void
    {
        $indexName = $indexDefinition->getIndexName();
        $domainId = $indexDefinition->getDomainId();

        $existingIndexName = $this->resolveExistingIndexName($indexDefinition);

        if ($existingIndexName === null) {
            $output->writeln(sprintf('No index for alias "%s" was not found on domain "%s"', $indexName, $domainId));
            $this->create($indexDefinition, $output);

            return;
        }

        if ($existingIndexName === $indexDefinition->getVersionedIndexName()) {
            $output->writeln(sprintf('Index "%s" on domain "%s" is up to date', $indexName, $domainId));

            return;
        }

        $output->writeln(sprintf('Migrating index "%s" on domain "%s"', $indexName, $domainId));

        $this->createIndexWhenNeeded($indexDefinition, $output);
        $this->indexRepository->reindex($existingIndexName, $indexDefinition->getVersionedIndexName());
        $output->writeln(sprintf('Moving alias to index "%s" on domain "%s"', $indexName, $domainId));
        $this->indexRepository->moveAlias($existingIndexName, $indexDefinition);
        $this->indexRepository->deleteIndex($existingIndexName);
    }

    /**
     * @param int[] $restrictToIds
     * @param string[] $fields
     */
    public function exportIds(
        AbstractIndex $index,
        IndexDefinition $indexDefinition,
        array $restrictToIds,
        array $fields = AbstractIndex::ALL_FIELDS,
    ): void {
        $this->sqlLoggerFacade->temporarilyDisableLogging();

        try {
            $indexAlias = $indexDefinition->getIndexAlias();
            $domainId = $indexDefinition->getDomainId();

            $chunkedIdsToExport = array_chunk($restrictToIds, $index->getExportBatchSize());

            foreach ($chunkedIdsToExport as $idsToExport) {
                $this->runWithSharedLock(
                    $indexDefinition,
                    function () use ($index, $indexAlias, $domainId, $idsToExport, $fields): void {
                        // detach objects from manager to prevent memory leaks
                        $this->entityManager->clear();
                        $currentBatchData = $index->getExportDataForIds($domainId, $idsToExport, $fields);

                        if (count($currentBatchData) > 0) {
                            $this->indexRepository->bulkUpdate($indexAlias, $currentBatchData);
                        }

                        $idsToDelete = $currentBatchData
                            |> array_keys(...)
                            |> (fn ($v) => array_diff($idsToExport, $v))
                            |> array_values(...);

                        if (count($idsToDelete) > 0) {
                            $this->indexRepository->deleteIds($indexAlias, $idsToDelete);
                        }
                    },
                );
            }
        } finally {
            $this->sqlLoggerFacade->reenableLogging();
        }
    }

    /**
     * Documents are written (and read from the database to be written) under the shared lock of the index, so any number
     * of exports go on at once, but none of them while the index is migrated.
     *
     * @template T
     * @param callable(): T $callback
     * @return T
     */
    protected function runWithSharedLock(IndexDefinition $indexDefinition, callable $callback): mixed
    {
        $lock = $this->createLock($indexDefinition);
        $lock->acquireRead(true);

        try {
            return $callback();
        } finally {
            $lock->release();
        }
    }

    /**
     * The migration copies the documents to a new index and moves the alias to it, so it waits for the running exports
     * and no export starts until it is done. Otherwise a change exported meanwhile would stay only in the old index.
     *
     * @template T
     * @param callable(): T $callback
     * @return T
     */
    protected function runWithExclusiveLock(IndexDefinition $indexDefinition, callable $callback): mixed
    {
        $lock = $this->createLock($indexDefinition);
        $lock->acquire(true);

        try {
            return $callback();
        } finally {
            $lock->release();
        }
    }

    protected function createLock(IndexDefinition $indexDefinition): SharedLockInterface
    {
        return $this->lockFactory->createLock(static::LOCK_RESOURCE_PREFIX . $indexDefinition->getIndexAlias(), null);
    }

    protected function createIndexWhenNoAliasFound(IndexDefinition $indexDefinition, OutputInterface $output): void
    {
        if ($this->indexRepository->findCurrentIndexNameForAlias($indexDefinition->getIndexAlias()) !== null) {
            return;
        }

        $output->writeln(sprintf(
            'Index "%s" does not exist on domain "%s"',
            $indexDefinition->getIndexName(),
            $indexDefinition->getDomainId(),
        ));
        $this->create($indexDefinition, $output);
    }

    protected function createIndexWhenNeeded(IndexDefinition $indexDefinition, OutputInterface $output): void
    {
        try {
            $this->indexRepository->createIndex($indexDefinition);
        } catch (ElasticsearchIndexAliasAlreadyExistsException $exception) {
            $output->writeln(sprintf(
                'Index "%s" was not created on domain "%s" because it already exists',
                $indexDefinition->getIndexName(),
                $indexDefinition->getDomainId(),
            ));
        }
    }

    protected function resolveExistingIndexName(IndexDefinition $indexDefinition): ?string
    {
        return $this->indexRepository->findCurrentIndexNameForAlias(
            $indexDefinition->getIndexAlias(),
        );
    }

    protected function createAlias(IndexDefinition $indexDefinition, OutputInterface $output): void
    {
        $output->writeln(sprintf(
            'Creating alias for index "%s" on domain "%s"',
            $indexDefinition->getIndexName(),
            $indexDefinition->getDomainId(),
        ));

        $this->indexRepository->createAlias($indexDefinition);
    }

    public function isIndexUpToDate(IndexDefinition $indexDefinition): bool
    {
        $existingIndexName = $this->indexRepository->findCurrentIndexNameForAlias($indexDefinition->getIndexAlias());

        return $existingIndexName === $indexDefinition->getVersionedIndexName();
    }
}
