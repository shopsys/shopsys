<?php

declare(strict_types=1);

namespace Tests\AdministrationBundle\Unit\Component\Datagrid\Filter;

use DateTimeZone;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\AdministrationBundle\Component\Datagrid\Condition\Condition;
use Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionOperatorEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\FilterEnvironment;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\Form\Data\FilterRuleData;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\TextFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathCardinalityEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathDescription;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum;
use Shopsys\FrameworkBundle\Component\Grid\DataSourceInterface;
use Tests\AdministrationBundle\Unit\Component\Datagrid\Fixture\CapturingAdapter;

final class TextFilterTest extends TestCase
{
    /**
     * An empty text is a value, "is (not) filled" tells only whether the text is missing.
     */
    public function testNullTestsIgnoreEmptyText(): void
    {
        $filter = $this->resolve();

        $this->assertEquals(Condition::isNull('text'), $filter->buildCondition($this->createRule(ExpressionOperatorEnum::IS_NULL, null)));
        $this->assertEquals(Condition::isNotNull('text'), $filter->buildCondition($this->createRule(ExpressionOperatorEnum::IS_NOT_NULL, null)));
    }

    /**
     * @return iterable<string, array{string|null}>
     */
    public static function noTextDataProvider(): iterable
    {
        yield 'no value' => [null];

        yield 'an empty text' => [''];

        yield 'white space' => ["  \t"];
    }

    /**
     * The administrator finds the empty texts by "is" with no text entered.
     */
    #[DataProvider('noTextDataProvider')]
    public function testExactComparisonWithoutTextComparesWithEmptyText(?string $value): void
    {
        $filter = $this->resolve();

        $this->assertEquals(Condition::equals('text', ''), $filter->buildCondition($this->createRule(ExpressionOperatorEnum::EQUALS, $value)));
        $this->assertEquals(Condition::notEquals('text', ''), $filter->buildCondition($this->createRule(ExpressionOperatorEnum::NOT_EQUALS, $value)));
    }

    /**
     * "Is not" without a text over a collection lists the records without any related row of an empty text.
     */
    public function testExactNegationWithoutTextOverCollectionNegatesTheWholeComparison(): void
    {
        $filter = $this->resolve(PathCardinalityEnum::TO_MANY);

        $this->assertEquals(Condition::not(Condition::equals('text', '')), $filter->buildCondition($this->createRule(ExpressionOperatorEnum::NOT_EQUALS, null)));
    }

    /**
     * Every text starts with, ends with and contains an empty text, so a search without a text narrows nothing.
     */
    public function testTextSearchWithoutTextNarrowsNothing(): void
    {
        $filter = $this->resolve();

        $this->assertNull($filter->buildCondition($this->createRule(ExpressionOperatorEnum::CONTAINS, '')));
        $this->assertNull($filter->buildCondition($this->createRule(ExpressionOperatorEnum::STARTS_WITH, null)));
        $this->assertNull($filter->buildCondition($this->createRule(ExpressionOperatorEnum::ENDS_WITH, '  ')));
    }

    private function resolve(PathCardinalityEnum $cardinality = PathCardinalityEnum::TO_ONE): TextFilter
    {
        $filter = TextFilter::new('text');
        $filter->resolveFor(new FilterEnvironment(
            new CapturingAdapter($this->createStub(DataSourceInterface::class), [
                'text' => new PathDescription('text', $cardinality, PathValueTypeEnum::STRING),
            ]),
            new ExpressionOperatorEnum(),
            new DateTimeZone('UTC'),
        ));

        return $filter;
    }

    private function createRule(string $operator, mixed $value): FilterRuleData
    {
        $rule = new FilterRuleData();
        $rule->operator = $operator;
        $rule->value = $value;

        return $rule;
    }
}
