<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm;

use Doctrine\ORM\Query;
use Doctrine\ORM\QueryBuilder;
use Shopsys\AdministrationBundle\Component\Doctrine\DatagridHydrator;

/**
 * The query of the values on a to-many path, built before any record is listed and executed for the records of each
 * page.
 */
final readonly class CollectionQuery
{
    public const string RECORD_ALIAS = 'record';

    public const string VALUE_ALIAS = 'value';

    public const string RECORDS_PARAMETER = 'records';

    /**
     * PostgreSQL takes at most 65,535 parameters in a query, and every record is one — a list without paging may have more
     */
    private const int RECORDS_PER_QUERY = 10_000;

    /**
     * @param string $path The to-many path, under which a row holds the list of its values — `items.name`
     * @param \Doctrine\ORM\QueryBuilder $queryBuilder Selects the identification of the record as `record` and the value
     * as `value`, of the records in the `records` parameter, which `getValuesByRecord()` sets
     */
    public function __construct(
        public string $path,
        public QueryBuilder $queryBuilder,
    ) {
    }

    /**
     * @param list<int|string> $recordIdentifications
     * @param array<string, mixed> $hints
     * @return array<int|string, list<mixed>> The values indexed by the identification of their record, a record without
     * any is left out — `[1 => ['Book', 'Pen']]`
     */
    public function getValuesByRecord(array $recordIdentifications, array $hints): array
    {
        $query = $this->queryBuilder->getQuery();

        foreach ($hints as $hintName => $hintValue) {
            $query->setHint($hintName, $hintValue);
        }

        // Doctrine selects the foreign keys of an entity only for the object hydration or on request,
        // without them the to-one associations of the listed entities would be hydrated as null
        $query->setHint(Query::HINT_INCLUDE_META_COLUMNS, true);

        $valuesByRecord = [];

        foreach (array_chunk($recordIdentifications, self::RECORDS_PER_QUERY) as $recordIdentificationsChunk) {
            $query->setParameter(self::RECORDS_PARAMETER, $recordIdentificationsChunk);

            foreach ($query->getResult(DatagridHydrator::HYDRATION_MODE) as $row) {
                $valuesByRecord[$row[self::RECORD_ALIAS]][] = $row[self::VALUE_ALIAS];
            }
        }

        return $valuesByRecord;
    }
}
