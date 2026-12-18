<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Datagrid\Filter;

use Doctrine\ORM\EntityRepository;
use Doctrine\ORM\QueryBuilder;
use Override;
use Shopsys\AdministrationBundle\Component\Datagrid\Condition\Comparison;
use Shopsys\AdministrationBundle\Component\Datagrid\Condition\ConditionInterface;
use Shopsys\AdministrationBundle\Component\Datagrid\Exception\InvalidDatagridDeclarationException;
use Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionOperatorEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionValueArityEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum;
use Shopsys\FrameworkBundle\Component\Utils\Presentable;
use Stringable;
use Symfony\Bridge\Doctrine\Form\Type\EntityType;
use Webmozart\Assert\Assert;

/**
 * A filter over a related entity — the path ends with an association rather than a value:
 *
 *     EntityFilter::new('author.publisher', t('Publisher'))
 *
 * - The select offers every row of the related entity, loaded whenever the list is displayed. The filter suits
 *   a small table only (a status, a unit, a flag), products are filtered by `ProductFilter` and its picker.
 * - The entity class comes from the description of the path, or from `setEntityClass()` when the adapter does not
 *   describe its paths.
 * - A missing relation is tested by "is (not) filled" on a to-one association a record may lack and by "has none /
 *   has some" on a collection.
 *
 * The offer does not depend on the domain of the list. For an entity that depends on the domain, limit the offer
 * by `setValueFormOptions(['query_builder' => ...])` or by overriding `createChoicesQueryBuilder()`. The limit
 * narrows the accepted values as well.
 */
class EntityFilter extends AbstractFilter
{
    protected const string IDENTIFIER_FIELD = 'id';

    /**
     * @var class-string|null
     */
    protected ?string $entityClass = null;

    /**
     * @param class-string $entityClass
     * @return $this
     */
    public function setEntityClass(string $entityClass): static
    {
        $this->entityClass = $entityClass;

        return $this;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    protected function getDefaultOperators(): array
    {
        return [
            ExpressionOperatorEnum::IN,
            ExpressionOperatorEnum::NOT_IN,
            ExpressionOperatorEnum::IS_NULL,
            ExpressionOperatorEnum::IS_NOT_NULL,
            ExpressionOperatorEnum::IS_EMPTY,
            ExpressionOperatorEnum::IS_NOT_EMPTY,
        ];
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getValueFormType(ExpressionValueArityEnum $arity): string
    {
        return EntityType::class;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    protected function getDefaultValueFormOptions(ExpressionValueArityEnum $arity): array
    {
        return [
            'class' => $this->getEntityClass(),
            'query_builder' => $this->createChoicesQueryBuilder(...),
            'choice_label' => $this->describeEntity(...),
            // a submitted identifier is looked up among the offered entities, not by a query of its own:
            // - such a query fails for an identifier outside the range of its column (an address edited by hand);
            // - the choice lists are then built anew for every select of the page, but the entities are still loaded
            //   by one query shared by the selects
            'choice_value' => $this->getChoiceValue(...),
            'multiple' => $arity === ExpressionValueArityEnum::LIST,
            'placeholder' => false,
        ];
    }

    /**
     * Loads the offered entities together with their translations by one query, so reading a translated name
     * needs no query for every entity.
     */
    protected function createChoicesQueryBuilder(EntityRepository $repository): QueryBuilder
    {
        $queryBuilder = $repository->createQueryBuilder('entity');
        $classMetadata = $queryBuilder->getEntityManager()->getClassMetadata($repository->getClassName());

        if ($classMetadata->hasAssociation('translations')) {
            $queryBuilder->leftJoin('entity.translations', 'translation')->addSelect('translation');
        }

        return $queryBuilder;
    }

    protected function getChoiceValue(?object $entity): ?string
    {
        return $entity === null ? null : (string)$this->getIdentifier($entity);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    protected function assertApplicable(): void
    {
        if ($this->pathDescription !== null && $this->pathDescription->valueType !== PathValueTypeEnum::ASSOCIATION) {
            throw InvalidDatagridDeclarationException::filterNotApplicable($this->getName(), sprintf('the path "%s" has to end with an association, it leads to %s.', $this->path, $this->pathDescription->valueType->name));
        }

        if ($this->getEntityClass() === null) {
            throw InvalidDatagridDeclarationException::filterNotApplicable($this->getName(), 'the adapter does not tell which entity the path leads to, set it by setEntityClass().');
        }
    }

    /**
     * @return class-string|null
     */
    protected function getEntityClass(): ?string
    {
        return $this->entityClass ?? $this->pathDescription?->targetEntityClass;
    }

    /**
     * A related entity is compared by its identifier — `author.publisher in [3]` → `author.publisher.id in [3]`.
     * A missing relation is tested on the association itself — `author.publisher isNull`.
     */
    #[Override]
    protected function createComparison(string $operator, mixed $value): ?ConditionInterface
    {
        if ($this->getValueArity($operator) === ExpressionValueArityEnum::NONE) {
            return new Comparison($this->path, $operator);
        }

        return new Comparison(
            $this->path . '.' . static::IDENTIFIER_FIELD,
            $operator,
            is_array($value) ? array_map($this->getIdentifier(...), $value) : $this->getIdentifier($value),
        );
    }

    /**
     * How a related entity reads in the select — the way the administration presents it, its name, or as a
     * last resort its identifier. Override for anything more specific, or pass `choice_label` in the form options.
     */
    protected function describeEntity(object $entity): string
    {
        if ($entity instanceof Presentable) {
            return $entity->toHumanReadable();
        }

        if (method_exists($entity, 'getName')) {
            return (string)$entity->getName();
        }

        if ($entity instanceof Stringable) {
            return (string)$entity;
        }

        return sprintf('#%s', $this->getIdentifier($entity));
    }

    protected function getIdentifier(object $entity): int|string
    {
        Assert::methodExists($entity, 'getId', sprintf('The entities of "%s" have to expose getId() to be filtered by.', $this->getName()));

        return $entity->getId();
    }
}
