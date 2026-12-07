<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Datagrid\Filter;

use LogicException;
use Override;
use Shopsys\AdministrationBundle\Component\Datagrid\Condition\Comparison;
use Shopsys\AdministrationBundle\Component\Datagrid\Condition\Condition;
use Shopsys\AdministrationBundle\Component\Datagrid\Condition\ConditionInterface;
use Shopsys\AdministrationBundle\Component\Datagrid\Exception\InvalidDatagridDeclarationException;
use Shopsys\AdministrationBundle\Component\Datagrid\Exception\PathNotFoundException;
use Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionOperatorEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionValueArityEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\Form\Data\FilterRuleData;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathDescription;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\String\UnicodeString;

/**
 * The common part of a filter, declared fluently — `TextFilter::new('author.fullName', t('Author'))`.
 * A type of filter says which operations it offers and how its value is entered.
 *
 * @phpstan-consistent-constructor
 */
abstract class AbstractFilter implements FilterInterface
{
    /**
     * The negating operations by their positive counterparts. Over a collection the filter negates the whole
     * positive condition instead, so "item name is not X" means no item is named X, not that some item is named
     * otherwise:
     *
     *     items.name notEquals 'X'  →  Condition::not(Condition::equals('items.name', 'X'))
     *
     * @var array<string, string>
     */
    protected const array POSITIVE_OPERATORS = [
        ExpressionOperatorEnum::NOT_EQUALS => ExpressionOperatorEnum::EQUALS,
        ExpressionOperatorEnum::NOT_IN => ExpressionOperatorEnum::IN,
    ];

    protected ?string $name = null;

    /**
     * @var string[]|null Null keeps the defaults of the type
     */
    protected ?array $operators = null;

    /**
     * @var array<string, mixed>
     */
    protected array $valueFormOptions = [];

    protected ?FilterEnvironment $environment = null;

    protected ?PathDescription $pathDescription = null;

    /**
     * @var string[]|null The operations left after `resolveFor()`, null before it
     */
    protected ?array $resolvedOperators = null;

    public function __construct(
        protected readonly string $path,
        protected ?string $label = null,
    ) {
    }

    /**
     * @param string $path Dot notation path of the records, the same one the fields use — `email`, `author.fullName`
     * @param string|null $label Shown to the administrator, derived from the last part of the path when not given
     */
    public static function new(string $path, ?string $label = null): static
    {
        return new static($path, $label);
    }

    /**
     * The name of a filter not named otherwise — `customerUser.email` → `customerUser_email`. A form name cannot
     * contain a dot.
     */
    public static function createNameFromPath(string $path): string
    {
        return str_replace('.', '_', $path);
    }

    /**
     * @return string[]
     */
    abstract protected function getDefaultOperators(): array;

    /**
     * Overrides the key of the filter in the request, which is derived from the path by default.
     *
     * @return $this
     */
    public function setName(string $name): static
    {
        $this->name = $name;

        return $this;
    }

    /**
     * @return $this
     */
    public function setLabel(string $label): static
    {
        $this->label = $label;

        return $this;
    }

    /**
     * Narrows the offered operations to a subset of the defaults of the type — the type knows how to enter and
     * translate only those.
     *
     * @param string[] $operators
     * @return $this
     */
    public function setOperators(array $operators): static
    {
        $unknownOperators = array_diff($operators, $this->getDefaultOperators());

        if ($unknownOperators !== []) {
            throw InvalidDatagridDeclarationException::filterNotApplicable($this->getName(), sprintf(
                'it offers only "%s", so "%s" cannot be set.',
                implode('", "', $this->getDefaultOperators()),
                implode('", "', $unknownOperators),
            ));
        }

        $this->operators = array_values($operators);

        return $this;
    }

    /**
     * Options merged into those of the value form type — `choices`, `query_builder`, `attr`, ...
     *
     * @param array<string, mixed> $valueFormOptions
     * @return $this
     */
    public function setValueFormOptions(array $valueFormOptions): static
    {
        $this->valueFormOptions = $valueFormOptions;

        return $this;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getName(): string
    {
        return $this->name ?? self::createNameFromPath($this->path);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getPath(): string
    {
        return $this->path;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getLabel(): string
    {
        if ($this->label !== null) {
            return $this->label;
        }

        $pathParts = explode('.', $this->path);

        return ucfirst((string)new UnicodeString(end($pathParts))->snake()->replace('_', ' '));
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getOperators(): array
    {
        return $this->resolvedOperators ?? $this->operators ?? $this->getDefaultOperators();
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getOperatorLabel(string $operator): string
    {
        return $this->getEnvironment()->expressionOperatorEnum->getLabel($operator);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getValueFormType(ExpressionValueArityEnum $arity): string
    {
        return TextType::class;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getValueFormOptions(ExpressionValueArityEnum $arity): array
    {
        return array_replace(['required' => false], $this->getDefaultValueFormOptions($arity), $this->valueFormOptions);
    }

    /**
     * @return array<string, mixed>
     */
    protected function getDefaultValueFormOptions(ExpressionValueArityEnum $arity): array
    {
        return [];
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function resolveFor(FilterEnvironment $environment): void
    {
        $this->environment = $environment;

        try {
            $this->pathDescription = $environment->describePath($this->path);
        } catch (PathNotFoundException $exception) {
            throw InvalidDatagridDeclarationException::filterNotApplicable($this->getName(), $exception->getMessage(), $exception);
        }

        $this->assertApplicable();

        $operators = $this->operators ?? $this->getDefaultOperators();
        $this->resolvedOperators = array_values(array_filter($operators, $this->isOperatorApplicable(...)));

        if ($this->resolvedOperators === []) {
            throw InvalidDatagridDeclarationException::filterNotApplicable($this->getName(), sprintf(
                'none of its operations "%s" is applicable to the path "%s".',
                implode('", "', $operators),
                $this->path,
            ));
        }
    }

    /**
     * The kinds of value the type of filter works with, null for any.
     *
     * @return \Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum[]|null
     */
    protected function getApplicableValueTypes(): ?array
    {
        return null;
    }

    /**
     * Fails when the path leads to a value the type of filter does not work with (see `getApplicableValueTypes()`).
     * A path the adapter does not describe is not checked.
     */
    protected function assertApplicable(): void
    {
        $valueTypes = $this->getApplicableValueTypes();

        if ($valueTypes === null || $this->pathDescription === null || in_array($this->pathDescription->valueType, $valueTypes, true)) {
            return;
        }

        throw InvalidDatagridDeclarationException::filterNotApplicable($this->getName(), sprintf(
            'the path "%s" leads to %s, the filter works with %s only.',
            $this->path,
            $this->pathDescription->valueType->name,
            implode(', ', array_map(static fn (PathValueTypeEnum $valueType): string => $valueType->name, $valueTypes)),
        ));
    }

    /**
     * An operation is offered on the path when:
     *
     * - it gives no wrong answer there (see `ExpressionOperatorEnum::findReasonOfInapplicability()`);
     * - it tells the records apart — a null test over a value every record has would list no record ("is not filled")
     *   or every record ("is filled").
     *
     * A path the adapter does not describe keeps every operation.
     */
    protected function isOperatorApplicable(string $operator): bool
    {
        if ($this->pathDescription === null) {
            return true;
        }

        if ($this->pathDescription->isNullable === false && in_array($operator, [ExpressionOperatorEnum::IS_NULL, ExpressionOperatorEnum::IS_NOT_NULL], true)) {
            return false;
        }

        return $this->getEnvironment()->expressionOperatorEnum->findReasonOfInapplicability($operator, $this->pathDescription) === null;
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function buildCondition(FilterRuleData $rule): ?ConditionInterface
    {
        $operator = $rule->operator;

        if ($operator === null || in_array($operator, $this->getOperators(), true) === false) {
            return null;
        }

        $value = $this->normalizeValue($operator, $rule->value);

        if ($value === null && $this->getValueArity($operator) !== ExpressionValueArityEnum::NONE) {
            return null;
        }

        $positiveOperator = static::POSITIVE_OPERATORS[$operator] ?? null;

        if ($positiveOperator !== null && $this->pathDescription?->isToMany() === true) {
            $condition = $this->createComparison($positiveOperator, $value);

            return $condition === null ? null : Condition::not($condition);
        }

        return $this->createComparison($operator, $value);
    }

    /**
     * The comparison of the filter path with a normalized value; a type of filter compares something else
     * (the identifier of a related entity, a range of a day) by overriding this.
     */
    protected function createComparison(string $operator, mixed $value): ?ConditionInterface
    {
        return new Comparison($this->path, $operator, $value);
    }

    /**
     * The value as submitted, in the shape the operator compares — null when nothing usable was given, so
     * that a rule without a value narrows nothing rather than everything.
     *
     * @return mixed Null, a single value, a non-empty list, or a pair of bounds
     */
    protected function normalizeValue(string $operator, mixed $value): mixed
    {
        return match ($this->getValueArity($operator)) {
            ExpressionValueArityEnum::NONE => null,
            ExpressionValueArityEnum::LIST => $this->normalizeList($value),
            ExpressionValueArityEnum::RANGE => $this->normalizeRange($value),
            ExpressionValueArityEnum::SINGLE => $this->normalizeSingleValue($value),
        };
    }

    protected function normalizeSingleValue(mixed $value): mixed
    {
        if (is_string($value)) {
            $value = trim($value);
        }

        return $value === null || $value === '' ? null : $value;
    }

    /**
     * @return list<mixed>|null
     */
    protected function normalizeList(mixed $value): ?array
    {
        if (is_iterable($value) === false) {
            return null;
        }

        $values = array_values(array_filter(
            is_array($value) ? $value : iterator_to_array($value),
            static fn (mixed $item): bool => $item !== null && $item !== '',
        ));

        return $values === [] ? null : $values;
    }

    /**
     * @return array{0: mixed, 1: mixed}|null
     */
    protected function normalizeRange(mixed $value): ?array
    {
        if (is_array($value) === false) {
            return null;
        }

        $from = $this->normalizeSingleValue($value['from'] ?? null);
        $to = $this->normalizeSingleValue($value['to'] ?? null);

        return $from === null || $to === null ? null : [$from, $to];
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getValueArity(string $operator): ExpressionValueArityEnum
    {
        return $this->getEnvironment()->expressionOperatorEnum->getValueArity($operator);
    }

    protected function getEnvironment(): FilterEnvironment
    {
        return $this->environment ?? throw new LogicException(sprintf('Filter "%s" has to be resolved for a datagrid first, call resolveFor().', $this->getName()));
    }
}
