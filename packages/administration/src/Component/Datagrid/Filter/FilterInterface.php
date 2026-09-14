<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Datagrid\Filter;

use Shopsys\AdministrationBundle\Component\Datagrid\Condition\ConditionInterface;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\Form\Data\FilterRuleData;

/**
 * A filter the administrator composes rules from — one path of the records, the operations offered on it,
 * the form of the value, and the translation of a submitted rule into a condition.
 *
 * A filter is a declaration: it never touches the adapter or a query. Whatever it cannot say through the
 * condition tree is not a filter but a `DqlCondition` returned from `buildCondition()`, with the datagrid
 * bound to the ORM adapter as the price.
 */
interface FilterInterface
{
    /**
     * The key of the filter in the request and in a saved state — stable and explicit, never a label.
     */
    public function getName(): string;

    public function getPath(): string;

    public function getLabel(): string;

    /**
     * The operations offered to the administrator, in the order they are offered — after `resolveFor()`
     * only those applicable to the path.
     *
     * @return string[] Cases of \Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionOperatorEnum
     */
    public function getOperators(): array;

    public function getOperatorLabel(string $operator): string;

    /**
     * The shape of the value the operation takes — usually the arity of the operation in the vocabulary,
     * but a filter may offer operations of its own that carry their value in themselves ("is yes").
     *
     * @return string One of \Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionValueArityEnum
     */
    public function getValueArity(string $operator): string;

    /**
     * The form type of the value of the operations of the arity — for a pair of bounds the type of one bound,
     * the form wraps it into a range itself. Not asked for the arity without a value.
     *
     * @param string $arity One of \Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionValueArityEnum
     * @return class-string<\Symfony\Component\Form\FormTypeInterface>
     */
    public function getValueFormType(string $arity): string;

    /**
     * @param string $arity One of \Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionValueArityEnum
     * @return array<string, mixed>
     */
    public function getValueFormOptions(string $arity): array;

    /**
     * Adapts the filter to the datagrid it is declared on: learns the path, keeps only the operations the
     * medium can evaluate on it, and refuses a declaration that cannot work at all.
     *
     * @throws \Shopsys\AdministrationBundle\Component\Datagrid\Exception\FilterNotApplicableException
     */
    public function resolveFor(FilterEnvironment $environment): void;

    /**
     * The condition of one submitted rule, null when the rule narrows nothing (usually when it has no value).
     */
    public function buildCondition(FilterRuleData $rule): ?ConditionInterface;
}
