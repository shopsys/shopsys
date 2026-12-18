<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Datagrid\Filter;

use Override;
use Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionOperatorEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum;

/**
 * A filter over a text — `TextFilter::new('author.fullName', t('Author name'))`.
 *
 * An empty text is a value, "is" and "is not" without a text compare with it:
 *
 *     is, no text      →  Condition::equals('note', '')
 *     is not, no text  →  Condition::notEquals('note', '')
 */
class TextFilter extends AbstractFilter
{
    /**
     * {@inheritdoc}
     */
    #[Override]
    protected function getDefaultOperators(): array
    {
        return [
            ExpressionOperatorEnum::CONTAINS,
            ExpressionOperatorEnum::STARTS_WITH,
            ExpressionOperatorEnum::ENDS_WITH,
            ExpressionOperatorEnum::EQUALS,
            ExpressionOperatorEnum::NOT_EQUALS,
            ExpressionOperatorEnum::IS_NULL,
            ExpressionOperatorEnum::IS_NOT_NULL,
        ];
    }

    /**
     * A text entered for any other value (a date, money) would fail to convert in the database.
     *
     * {@inheritdoc}
     */
    #[Override]
    protected function getApplicableValueTypes(): array
    {
        return [PathValueTypeEnum::STRING];
    }

    /**
     * A missing text of "is" and "is not" is the empty text — `null` → `''`.
     */
    #[Override]
    protected function normalizeValue(string $operator, mixed $value): mixed
    {
        $value = parent::normalizeValue($operator, $value);

        if ($value === null && in_array($operator, [ExpressionOperatorEnum::EQUALS, ExpressionOperatorEnum::NOT_EQUALS], true)) {
            return '';
        }

        return $value;
    }
}
