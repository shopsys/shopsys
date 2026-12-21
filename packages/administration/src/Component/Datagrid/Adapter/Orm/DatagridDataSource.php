<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm;

use Closure;
use Doctrine\ORM\QueryBuilder;
use Override;
use Shopsys\AdministrationBundle\Component\Doctrine\DatagridHydrator;
use Shopsys\FrameworkBundle\Component\Grid\QueryBuilderWithRowManipulatorDataSource;
use Shopsys\FrameworkBundle\Component\Paginator\PaginationResult;
use Shopsys\FrameworkBundle\Component\Paginator\QueryPaginator;

final class DatagridDataSource extends QueryBuilderWithRowManipulatorDataSource
{
    public const string ORDER_PROPERTIES_SEPARATOR = ',';

    /**
     * @param array<string, mixed> $hints
     * @param list<\Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm\CollectionQuery> $collectionQueries Queries of the values on the to-many paths, executed for the records of each page
     */
    public function __construct(
        QueryBuilder $queryBuilder,
        string $rowIdSourceColumnName,
        Closure $manipulateRowCallback,
        array $hints,
        private readonly array $collectionQueries,
    ) {
        parent::__construct($queryBuilder, $rowIdSourceColumnName, $manipulateRowCallback, $hints);
    }

    /**
     * Fields combining multiple properties pass them as a comma-separated list (see Datagrid::createView()),
     * the rows are then ordered by all of them in the given order
     */
    #[Override]
    protected function addQueryOrder(
        QueryBuilder $queryBuilder,
        string $orderSourceColumnName,
        string $orderDirection,
    ): void {
        $queryBuilder->resetDQLPart('orderBy');

        foreach (explode(self::ORDER_PROPERTIES_SEPARATOR, $orderSourceColumnName) as $orderProperty) {
            $queryBuilder->addOrderBy(
                str_replace('.', '__', $orderProperty),
                $this->resolveSortDirection($orderDirection),
            );
        }
    }

    #[Override]
    public function getPaginatedRows(
        ?int $limit = null,
        int $page = 1,
        ?string $orderSourceColumnName = null,
        string $orderDirection = self::ORDER_ASC,
    ): PaginationResult {
        $queryBuilder = clone $this->queryBuilder;

        if ($orderSourceColumnName !== null) {
            $this->addQueryOrder($queryBuilder, $orderSourceColumnName, $orderDirection);
        }

        $queryPaginator = new QueryPaginator($queryBuilder, DatagridHydrator::HYDRATION_MODE, $this->hints);
        $queryPaginator->includeMetaColumns();

        $originalPaginationResult = $queryPaginator->getResult($page, $limit, $this->getTotalRowsCount());
        $results = $this->addCollectionValues($originalPaginationResult->getResults());

        foreach ($results as $key => $result) {
            $results[$key] = call_user_func($this->manipulateRowCallback, $result, $results);
        }

        return new PaginationResult(
            $originalPaginationResult->getPage(),
            $originalPaginationResult->getPageSize(),
            $originalPaginationResult->getTotalCount(),
            $results,
        );
    }

    /**
     * Adds the values of every to-many path to the rows of one page, as a list under the path —
     * `['id' => 1, 'items.name' => ['Book', 'Pen']]`, an empty list for a record without any.
     *
     * @param list<array<string, mixed>> $rows
     * @return list<array<string, mixed>>
     */
    private function addCollectionValues(array $rows): array
    {
        if ($rows === []) {
            return $rows;
        }

        $identifications = array_column($rows, $this->rowIdSourceColumnName);

        foreach ($this->collectionQueries as $collectionQuery) {
            $valuesByRecord = $collectionQuery->getValuesByRecord($identifications, $this->hints);

            foreach ($rows as $key => $row) {
                $rows[$key][$collectionQuery->path] = $valuesByRecord[$row[$this->rowIdSourceColumnName]] ?? [];
            }
        }

        return $rows;
    }
}
