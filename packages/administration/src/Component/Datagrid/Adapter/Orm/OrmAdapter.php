<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm;

use Closure;
use Doctrine\Persistence\ManagerRegistry;
use Override;
use Shopsys\AdministrationBundle\Component\Crud\Helper\CrudEntityIdentifierExtractor;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\DatasourceRequest;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\EntityClassAwareAdapterInterface;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm\Expression\DqlExpressionBuilderFactoryInterface;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\PathDescribingAdapterInterface;
use Shopsys\AdministrationBundle\Component\Datagrid\Field\FieldDescriptor;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathDescription;
use Shopsys\FrameworkBundle\Component\Grid\DataSourceInterface;
use Shopsys\FrameworkBundle\Component\Grid\HintsHelper;
use Shopsys\FrameworkBundle\Model\Localization\Localization;

final class OrmAdapter implements EntityClassAwareAdapterInterface, PathDescribingAdapterInterface
{
    private ProxyQuery $proxyQuery;

    /**
     * @param class-string $entityClass
     * @param null|\Closure(\Doctrine\ORM\QueryBuilder $configureQuery): void $configureQuery
     */
    public function __construct(
        private readonly string $entityClass,
        private readonly ManagerRegistry $managerRegistry,
        private readonly Localization $localization,
        private readonly HintsHelper $hintsHelper,
        private readonly CrudEntityIdentifierExtractor $crudEntityIdentifierExtractor,
        private readonly DqlExpressionBuilderFactoryInterface $dqlExpressionBuilderFactory,
        private readonly PathWalkerInterface $pathWalker,
        ?Closure $configureQuery,
    ) {
        $this->proxyQuery = $this->createProxyQuery($entityClass);

        if ($configureQuery !== null) {
            $configureQuery($this->proxyQuery->getQueryBuilder());
        }
    }

    /**
     * @return class-string
     */
    #[Override]
    public function getEntityClass(): string
    {
        return $this->entityClass;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function describePath(string $path): PathDescription
    {
        return $this->pathWalker->walk($this->entityClass, $path)->description;
    }

    /**
     * The query built in the constructor is a prototype, every request composes the selects and the condition
     * on its own copy:
     *
     * - the same request builds the same query;
     * - the joins and the parameters of a condition never reach the prototype.
     */
    #[Override]
    public function getDatasource(DatasourceRequest $request): DataSourceInterface
    {
        $proxyQuery = clone $this->proxyQuery;
        $proxyQuery->addSelect($request->identificationName);
        $collectionQueries = [];

        foreach ($request->fields as $field) {
            foreach ($field->getSelectProperties() as $selectProperty) {
                if ($this->describePath($selectProperty)->isToMany()) {
                    // joined, the path would list the record once per related row, so its values are fetched for the listed page
                    $collectionQueries[$selectProperty] ??= $proxyQuery->createCollectionQuery($selectProperty, $request->identificationName);
                } else {
                    $proxyQuery->addSelect($selectProperty);
                }
            }
        }

        if ($request->condition !== null) {
            $proxyQuery->applyExpression($this->dqlExpressionBuilderFactory->create($proxyQuery)->compile($request->condition));
        }

        $fields = $request->fields;

        return new DatagridDataSource(
            $proxyQuery->getQueryBuilder(),
            $request->identificationName,
            function ($row, $results) use ($fields) {
                foreach ($fields as $field) {
                    if ($field->getTransform() === null && !$field->hasMultipleProperties()) {
                        // the grid reads the value directly from the selected property
                        continue;
                    }

                    $row[$field->getName()] = $this->computeFieldValue($field, $row, $results);
                }

                return $row;
            },
            $this->hintsHelper->getDefaultHints(),
            array_values($collectionQueries),
        );
    }

    /**
     * @param mixed[] $row
     * @param mixed[][] $results
     */
    private function computeFieldValue(FieldDescriptor $field, array $row, array $results): mixed
    {
        $valuesByProperty = [];

        foreach ($field->getProperties() as $property) {
            $valuesByProperty[$property] = $row[$property] ?? null;
        }

        $value = $field->hasMultipleProperties() ? $valuesByProperty : reset($valuesByProperty);

        if ($field->getTransform() !== null) {
            return call_user_func($field->getTransform(), $value, $row, $results);
        }

        if (is_array($value) && $field->getTemplate() === null) {
            // without a template there is nothing to render the combined values with, so they are joined into one string,
            // the values of a to-many path by commas — ['number' => '2024001', 'items.catnum' => ['A1', 'B2']] → '2024001 A1, B2'
            $propertyValues = array_map(static fn (mixed $propertyValue): mixed => is_array($propertyValue) ? implode(', ', $propertyValue) : $propertyValue, $value);

            return implode(' ', array_filter($propertyValues, static fn (mixed $propertyValue) => $propertyValue !== null && $propertyValue !== ''));
        }

        return $value;
    }

    /**
     * @param class-string $entityClass
     */
    private function createProxyQuery(string $entityClass): ProxyQuery
    {
        $this->crudEntityIdentifierExtractor->assertSupportedEntity($entityClass);

        /** @var \Doctrine\ORM\EntityManager $entityManager */
        $entityManager = $this->managerRegistry->getManagerForClass($entityClass);

        return new ProxyQuery(
            $entityClass,
            $entityManager,
            $this->pathWalker,
            $this->localization->getCurrentLocaleForTranslatableEntities(),
        );
    }
}
