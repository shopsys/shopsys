<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm;

use Closure;
use DateTime;
use DateTimeImmutable;
use DateTimeInterface;
use DateTimeZone;
use Doctrine\DBAL\Types\DateImmutableType;
use Doctrine\DBAL\Types\DateTimeImmutableType;
use Doctrine\DBAL\Types\DateTimeType;
use Doctrine\DBAL\Types\DateTimeTzImmutableType;
use Doctrine\DBAL\Types\DateTimeTzType;
use Doctrine\DBAL\Types\DateTimeUtcImmutableType;
use Doctrine\DBAL\Types\DateTimeUtcType;
use Doctrine\DBAL\Types\DateType;
use Doctrine\DBAL\Types\TimeImmutableType;
use Doctrine\DBAL\Types\TimeType;
use Doctrine\DBAL\Types\Type;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Query\Expr\Join;
use Doctrine\ORM\QueryBuilder;
use Shopsys\AdministrationBundle\Component\Datagrid\Exception\UnsupportedConditionException;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum;
use Stringable;

/**
 * Owns the query of a datagrid and adds the selects, the parameters and the `EXISTS` subqueries its paths need.
 * Builds the queries of the values of the selected collections as well.
 */
final class ProxyQuery
{
    public const DEFAULT_ALIAS = 'o';

    private const string SUBQUERY_ALIAS_PREFIX = 'dgsub_';

    private const string COLLECTION_ALIAS = 'dgcol';

    private const string COLLECTION_ENTITY_ALIAS = 'dgcol_entity';

    private const string PARAMETER_NAME_PREFIX = 'dgexpr_';

    private const array MUTABLE_DATE_TYPES = [
        DateType::class,
        DateTimeType::class,
        DateTimeTzType::class,
        DateTimeUtcType::class,
        TimeType::class,
    ];

    private const array IMMUTABLE_DATE_TYPES = [
        DateImmutableType::class,
        DateTimeImmutableType::class,
        DateTimeTzImmutableType::class,
        DateTimeUtcImmutableType::class,
        TimeImmutableType::class,
    ];

    private const array ZONELESS_DATETIME_TYPES = [
        DateTimeType::class,
        DateTimeImmutableType::class,
    ];

    private QueryBuilder $queryBuilder;

    private PathJoiner $pathJoiner;

    /**
     * @var array<string, string>
     */
    private array $selects = [];

    private int $parameterCounter = 0;

    private int $subqueryCounter = 0;

    /**
     * @param class-string $entityClass
     */
    public function __construct(
        private readonly string $entityClass,
        private readonly EntityManagerInterface $entityManager,
        private readonly PathWalkerInterface $pathWalker,
        private readonly string $locale,
    ) {
        $this->queryBuilder = $this->createQueryBuilder(self::DEFAULT_ALIAS);
        $this->pathJoiner = new PathJoiner($this->queryBuilder, self::DEFAULT_ALIAS, $locale, joinsThroughAssociations: false);
    }

    public function __clone()
    {
        $this->queryBuilder = clone $this->queryBuilder;
        $this->pathJoiner = $this->pathJoiner->withQueryBuilder($this->queryBuilder);
    }

    public function addSelect(string $select): void
    {
        if (array_key_exists($select, $this->selects)) {
            return;
        }

        $pathResolution = $this->resolvePath($select);

        if ($pathResolution->isToMany()) {
            throw UnsupportedConditionException::toManySelectNotSupported($select);
        }

        $this->selects[$select] = $pathResolution->selectAlias;
        $this->queryBuilder->addSelect($pathResolution->dqlExpression . ' AS ' . $pathResolution->selectAlias);
    }

    /**
     * Builds the query of the values on a to-many path, each value with the identification of its record — `items.name`:
     * `SELECT dgcol.id AS record, dgcol_items_join.name AS value FROM App\Order dgcol
     * INNER JOIN dgcol.items dgcol_items_join
     * WHERE dgcol.id IN (:records) AND dgcol_items_join.name IS NOT NULL ORDER BY dgcol_items_join.name`.
     *
     * A query gives one value per related row, so a value repeats when the path reaches it through several rows,
     * and leaves a missing one out, such as of an order item without a product. A path ending with the entities
     * themselves (`items`) gives the entities, ordered by their identifier.
     *
     * @param string $identificationPath The path the listed records are identified by — `id`
     */
    public function createCollectionQuery(string $path, string $identificationPath): CollectionQuery
    {
        $queryBuilder = $this->createQueryBuilder(self::COLLECTION_ALIAS);
        $pathJoiner = new PathJoiner($queryBuilder, self::COLLECTION_ALIAS, $this->locale, joinsThroughAssociations: true);
        $identificationExpression = $pathJoiner->resolve($this->pathWalker->walk($this->entityClass, $identificationPath))->dqlExpression;
        $valueResolution = $pathJoiner->resolve($this->pathWalker->walk($this->entityClass, $path));

        $queryBuilder
            ->select(sprintf('%s AS %s', $identificationExpression, CollectionQuery::RECORD_ALIAS))
            ->andWhere(sprintf('%s IN (:%s)', $identificationExpression, CollectionQuery::RECORDS_PARAMETER));

        if ($valueResolution->description->valueType === PathValueTypeEnum::ASSOCIATION) {
            $entityClass = $valueResolution->description->targetEntityClass;
            $entityMetadata = $this->entityManager->getClassMetadata($entityClass);

            if ($entityMetadata->isIdentifierComposite) {
                throw UnsupportedConditionException::compositeIdentifierEntitiesNotSupported($path);
            }

            // Doctrine selects no entity joined through an association unless its root is selected too,
            // so the entities are joined once more by themselves
            $queryBuilder
                ->addSelect(sprintf('%s AS %s', self::COLLECTION_ENTITY_ALIAS, CollectionQuery::VALUE_ALIAS))
                ->innerJoin($entityClass, self::COLLECTION_ENTITY_ALIAS, Join::WITH, sprintf('%s = %s', self::COLLECTION_ENTITY_ALIAS, $valueResolution->dqlExpression))
                ->orderBy(self::COLLECTION_ENTITY_ALIAS . '.' . $entityMetadata->getSingleIdentifierFieldName());

            return new CollectionQuery($path, $queryBuilder);
        }

        $queryBuilder
            ->addSelect(sprintf('%s AS %s', $valueResolution->dqlExpression, CollectionQuery::VALUE_ALIAS))
            ->andWhere(sprintf('%s IS NOT NULL', $valueResolution->dqlExpression));

        // ordered by the expression, the hints collate only a result variable of a `string` column, not of a `text` one;
        // a value PostgreSQL cannot order, such as of a `json` column, is left in the order of the database
        if ($valueResolution->description->valueType !== PathValueTypeEnum::UNKNOWN) {
            $queryBuilder->orderBy($valueResolution->dqlExpression);
        }

        return new CollectionQuery($path, $queryBuilder);
    }

    /**
     * Resolves a dot notation path against the query, joining every association on the way —
     * `currency.code` → `LEFT JOIN App\Currency currency_join WITH o.currency = currency_join`, `currency_join.code`.
     *
     * A path through a to-many association is returned without a DQL expression, match it by `exists()`.
     */
    public function resolvePath(string $path): PathResolution
    {
        return $this->pathJoiner->resolve($this->pathWalker->walk($this->entityClass, $path));
    }

    /**
     * @param string|null $type Doctrine type the value is converted by, typically the type of the compared field
     * @return string Name of the parameter, to be used as `:name` in the expression
     */
    public function addParameter(mixed $value, ?string $type = null): string
    {
        $name = self::PARAMETER_NAME_PREFIX . $this->parameterCounter++;
        $this->queryBuilder->setParameter($name, $this->normalizeDate($value, $type), $type);

        return $name;
    }

    /**
     * Builds an `EXISTS` subquery matching a record with a related row on the path:
     * `EXISTS(SELECT 1 FROM App\Product dgsub_0 INNER JOIN dgsub_0.domains dgsub_0_domains_join WHERE dgsub_0.id = o.id AND dgsub_0_domains_join.domainId = :dgexpr_0)`.
     *
     * @param \Closure(\Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm\PathResolution): string $buildPredicate Builds the predicate the related row has to match, from the path resolved in the subquery
     */
    public function exists(string $path, Closure $buildPredicate): string
    {
        $subqueryAlias = self::SUBQUERY_ALIAS_PREFIX . $this->subqueryCounter++;
        $identifierField = $this->entityManager->getClassMetadata($this->entityClass)->getSingleIdentifierFieldName();
        $subqueryBuilder = $this->createQueryBuilder($subqueryAlias)
            ->select('1')
            ->where(sprintf('%s.%s = %s.%s', $subqueryAlias, $identifierField, self::DEFAULT_ALIAS, $identifierField));

        // the joins may narrow the related rows by conditions of their own, added after the correlation
        $subqueryPathJoiner = new PathJoiner($subqueryBuilder, $subqueryAlias, $this->locale, joinsThroughAssociations: true);
        $pathResolution = $subqueryPathJoiner->resolve($this->pathWalker->walk($this->entityClass, $path));
        $subqueryBuilder->andWhere($buildPredicate($pathResolution));

        // the subquery is embedded as plain DQL, so the parameters of its own joins have to be carried
        // over to the query that is actually executed
        foreach ($subqueryBuilder->getParameters() as $parameter) {
            $this->queryBuilder->setParameter($parameter->getName(), $parameter->getValue(), $parameter->getType());
        }

        return sprintf('EXISTS(%s)', $subqueryBuilder->getDQL());
    }

    public function applyExpression(Stringable|string $expression): void
    {
        $this->queryBuilder->andWhere($expression);
    }

    public function getQueryBuilder(): QueryBuilder
    {
        return $this->queryBuilder;
    }

    /**
     * Converts a date of a condition, which may be of either class and in any time zone, to what the Doctrine type
     * of the field takes:
     *
     * - to the class the type declares, Doctrine converts no other one;
     * - for `datetime` and `datetime_immutable`, to the default time zone, as the type writes the time without its
     *   zone and reads it in the default one — with UTC as default, `2024-05-12 00:00 +02:00` → `2024-05-11 22:00`.
     */
    private function normalizeDate(mixed $value, ?string $type): mixed
    {
        if ($value instanceof DateTimeInterface === false || $type === null || Type::hasType($type) === false) {
            return $value;
        }

        $doctrineType = Type::getType($type);

        if ($this->isOfAny($doctrineType, self::ZONELESS_DATETIME_TYPES)) {
            $value = DateTimeImmutable::createFromInterface($value)->setTimezone(new DateTimeZone(date_default_timezone_get()));
        }

        if ($this->isOfAny($doctrineType, self::MUTABLE_DATE_TYPES)) {
            return DateTime::createFromInterface($value);
        }

        if ($this->isOfAny($doctrineType, self::IMMUTABLE_DATE_TYPES)) {
            return DateTimeImmutable::createFromInterface($value);
        }

        return $value;
    }

    /**
     * @param class-string[] $classes
     */
    private function isOfAny(object $object, array $classes): bool
    {
        return array_any($classes, static fn (string $class): bool => $object instanceof $class);
    }

    private function createQueryBuilder(string $alias): QueryBuilder
    {
        /** @var \Doctrine\ORM\EntityRepository $repository */
        $repository = $this->entityManager->getRepository($this->entityClass);

        return $repository->createQueryBuilder($alias)->resetDQLPart('select');
    }
}
