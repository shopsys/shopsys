<?php

declare(strict_types=1);

namespace Tests\AdministrationBundle\Unit\Component\Datagrid\Filter;

use DateTimeZone;
use LogicException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\AdapterInterface;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\DatasourceRequest;
use Shopsys\AdministrationBundle\Component\Datagrid\Condition\Condition;
use Shopsys\AdministrationBundle\Component\Datagrid\Exception\InvalidDatagridDeclarationException;
use Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionOperatorEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionValueArityEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\AbstractFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\BooleanFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\DateFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\FilterEnvironment;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\FilterInterface;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\Form\Data\FilterRuleData;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\MoneyFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\NumericFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\TextFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\IntegerRange;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathCardinalityEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathDescription;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum;
use Shopsys\FrameworkBundle\Component\Grid\DataSourceInterface;
use Symfony\Component\Form\Extension\Core\Type\IntegerType;
use Symfony\Component\Form\Extension\Core\Type\NumberType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Validator\Constraints\NotBlank;
use Symfony\Component\Validator\Constraints\Range;
use Tests\AdministrationBundle\Unit\Component\Datagrid\Fixture\CapturingAdapter;

final class AbstractFilterTest extends TestCase
{
    public function testNameAndLabelAreDerivedFromThePath(): void
    {
        $filter = TextFilter::new('author.fullName');

        $this->assertSame('author_fullName', $filter->getName());
        $this->assertSame('Full name', $filter->getLabel());
        $this->assertSame('Name', TextFilter::new('name')->getLabel());
    }

    public function testValueIsEnteredAsTextUnlessTheTypeSaysOtherwise(): void
    {
        $filter = $this->createResolvedFilter(TextFilter::new('name'));

        $this->assertSame(TextType::class, $filter->getValueFormType(ExpressionValueArityEnum::SINGLE));
    }

    public function testNameAndLabelCanBeGiven(): void
    {
        $filter = TextFilter::new('author.fullName', 'Author')->setName('author');

        $this->assertSame('author', $filter->getName());
        $this->assertSame('Author', $filter->getLabel());
    }

    /**
     * A collection has no single value to be missing, so the null tests the type offers are dropped over it.
     */
    public function testOperatorsAreNarrowedToThoseApplicableToThePath(): void
    {
        $filter = NumericFilter::new('items.quantity');

        $filter->resolveFor($this->createEnvironment([
            'items.quantity' => new PathDescription('items.quantity', PathCardinalityEnum::TO_MANY, PathValueTypeEnum::INTEGER),
        ]));

        $this->assertSame([
            ExpressionOperatorEnum::EQUALS,
            ExpressionOperatorEnum::NOT_EQUALS,
            ExpressionOperatorEnum::GREATER_THAN,
            ExpressionOperatorEnum::GREATER_THAN_OR_EQUAL,
            ExpressionOperatorEnum::LESS_THAN,
            ExpressionOperatorEnum::LESS_THAN_OR_EQUAL,
            ExpressionOperatorEnum::BETWEEN,
        ], $filter->getOperators());
        $this->assertSame(IntegerType::class, $filter->getValueFormType(ExpressionValueArityEnum::SINGLE));
    }

    public function testOperatorsCanBeRestrictedByTheDeclaration(): void
    {
        $filter = TextFilter::new('name')->setOperators([ExpressionOperatorEnum::EQUALS]);

        $filter->resolveFor($this->createEnvironment());

        $this->assertSame([ExpressionOperatorEnum::EQUALS], $filter->getOperators());
    }

    /**
     * The type knows how to enter and translate only its own operations, so the declaration cannot add another.
     */
    public function testOperationNotOfferedByTheTypeCannotBeSet(): void
    {
        $this->expectException(InvalidDatagridDeclarationException::class);
        $this->expectExceptionMessage('"isEmpty" cannot be set');

        TextFilter::new('name')->setOperators([ExpressionOperatorEnum::EQUALS, ExpressionOperatorEnum::IS_EMPTY]);
    }

    /**
     * @return array<string, array{\Shopsys\AdministrationBundle\Component\Datagrid\Filter\AbstractFilter, \Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum}>
     */
    public static function filterOverOtherKindOfValueDataProvider(): array
    {
        return [
            'text filter over a number' => [TextFilter::new('value'), PathValueTypeEnum::DECIMAL],
            'numeric filter over money' => [NumericFilter::new('value'), PathValueTypeEnum::MONEY],
            'money filter over a number' => [MoneyFilter::new('value'), PathValueTypeEnum::DECIMAL],
            'numeric filter over a text' => [NumericFilter::new('value'), PathValueTypeEnum::STRING],
            'date filter over a text' => [DateFilter::new('value'), PathValueTypeEnum::STRING],
            'boolean filter over a number' => [BooleanFilter::new('value'), PathValueTypeEnum::INTEGER],
        ];
    }

    /**
     * A value entered for another kind of value would fail to convert in the database or quietly match nonsense.
     */
    #[DataProvider('filterOverOtherKindOfValueDataProvider')]
    public function testFilterOverOtherKindOfValueIsRefused(AbstractFilter $filter, PathValueTypeEnum $valueType): void
    {
        $this->expectException(InvalidDatagridDeclarationException::class);
        $this->expectExceptionMessage(sprintf('the path "value" leads to %s', $valueType->name));

        $filter->resolveFor($this->createEnvironment([
            'value' => new PathDescription('value', PathCardinalityEnum::TO_ONE, $valueType),
        ]));
    }

    public function testIntegerIsHeldWithinTheRangeOfItsColumn(): void
    {
        $filter = NumericFilter::new('rating')->setValueFormOptions(['constraints' => [new NotBlank()]]);
        $filter->resolveFor($this->createEnvironment([
            'rating' => new PathDescription('rating', PathCardinalityEnum::TO_ONE, PathValueTypeEnum::INTEGER, integerRange: new IntegerRange(-32768, 32767)),
        ]));

        $constraints = $filter->getValueFormOptions(ExpressionValueArityEnum::SINGLE)['constraints'];

        $this->assertInstanceOf(NotBlank::class, $constraints[0]);
        $this->assertEquals(new Range(min: -32768, max: 32767), $constraints[1]);
    }

    /**
     * @return iterable<string, array{\Shopsys\AdministrationBundle\Component\Datagrid\Filter\AbstractFilter, \Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum, string[]}>
     */
    public static function filterOverValueEveryRecordHasDataProvider(): iterable
    {
        $comparisons = [
            ExpressionOperatorEnum::EQUALS,
            ExpressionOperatorEnum::NOT_EQUALS,
            ExpressionOperatorEnum::GREATER_THAN,
            ExpressionOperatorEnum::GREATER_THAN_OR_EQUAL,
            ExpressionOperatorEnum::LESS_THAN,
            ExpressionOperatorEnum::LESS_THAN_OR_EQUAL,
            ExpressionOperatorEnum::BETWEEN,
        ];

        yield 'text filter' => [TextFilter::new('value'), PathValueTypeEnum::STRING, [
            ExpressionOperatorEnum::CONTAINS,
            ExpressionOperatorEnum::STARTS_WITH,
            ExpressionOperatorEnum::ENDS_WITH,
            ExpressionOperatorEnum::EQUALS,
            ExpressionOperatorEnum::NOT_EQUALS,
        ]];

        yield 'numeric filter' => [NumericFilter::new('value'), PathValueTypeEnum::INTEGER, $comparisons];

        yield 'money filter' => [MoneyFilter::new('value'), PathValueTypeEnum::MONEY, $comparisons];

        yield 'date filter' => [DateFilter::new('value'), PathValueTypeEnum::DATETIME, [
            ExpressionOperatorEnum::EQUALS,
            ExpressionOperatorEnum::LESS_THAN,
            ExpressionOperatorEnum::GREATER_THAN,
            ExpressionOperatorEnum::BETWEEN,
        ]];
    }

    /**
     * "Is not filled" would list no record there and "is filled" every record.
     *
     * @param string[] $expectedOperators
     */
    #[DataProvider('filterOverValueEveryRecordHasDataProvider')]
    public function testNullTestsAreNotOfferedOverValueEveryRecordHas(
        AbstractFilter $filter,
        PathValueTypeEnum $valueType,
        array $expectedOperators,
    ): void {
        $filter->resolveFor($this->createEnvironment([
            'value' => new PathDescription('value', PathCardinalityEnum::TO_ONE, $valueType, isNullable: false),
        ]));

        $this->assertSame($expectedOperators, $filter->getOperators());
    }

    public function testNullTestsAreOfferedOverValueThatMayBeMissing(): void
    {
        $filter = DateFilter::new('value');

        $filter->resolveFor($this->createEnvironment([
            'value' => new PathDescription('value', PathCardinalityEnum::TO_ONE, PathValueTypeEnum::DATETIME, isNullable: true),
        ]));

        $this->assertContains(ExpressionOperatorEnum::IS_NULL, $filter->getOperators());
        $this->assertContains(ExpressionOperatorEnum::IS_NOT_NULL, $filter->getOperators());
    }

    /**
     * The declaration keeps its order, so the operation following the dropped null test is the one a rule starts with.
     */
    public function testDeclaredNullTestIsDroppedOverValueEveryRecordHas(): void
    {
        $filter = DateFilter::new('createdAt')->setOperators([ExpressionOperatorEnum::IS_NULL, ExpressionOperatorEnum::LESS_THAN, ExpressionOperatorEnum::EQUALS]);

        $filter->resolveFor($this->createEnvironment([
            'createdAt' => new PathDescription('createdAt', PathCardinalityEnum::TO_ONE, PathValueTypeEnum::DATETIME, isNullable: false),
        ]));

        $this->assertSame([ExpressionOperatorEnum::LESS_THAN, ExpressionOperatorEnum::EQUALS], $filter->getOperators());
    }

    /**
     * An adapter that does not describe its paths does not tell whether a value may be missing.
     */
    public function testEveryOperationIsOfferedOverPathTheAdapterDoesNotDescribe(): void
    {
        $adapter = new class() implements AdapterInterface {
            public function getDatasource(DatasourceRequest $request): DataSourceInterface
            {
                throw new LogicException('The filters never ask for the records.');
            }
        };
        $filter = DateFilter::new('createdAt');

        $filter->resolveFor(new FilterEnvironment($adapter, new ExpressionOperatorEnum(), new DateTimeZone('UTC')));

        $this->assertSame([
            ExpressionOperatorEnum::EQUALS,
            ExpressionOperatorEnum::LESS_THAN,
            ExpressionOperatorEnum::GREATER_THAN,
            ExpressionOperatorEnum::BETWEEN,
            ExpressionOperatorEnum::IS_NULL,
            ExpressionOperatorEnum::IS_NOT_NULL,
        ], $filter->getOperators());
    }

    /**
     * @return iterable<string, array{\Shopsys\AdministrationBundle\Component\Datagrid\Filter\AbstractFilter, \Shopsys\AdministrationBundle\Component\Datagrid\Path\PathDescription, string}>
     */
    public static function filterWithNoApplicableOperationDataProvider(): iterable
    {
        yield 'null test over a collection' => [
            TextFilter::new('items.name')->setOperators([ExpressionOperatorEnum::IS_NULL]),
            new PathDescription('items.name', PathCardinalityEnum::TO_MANY, PathValueTypeEnum::STRING),
            'Filter "items_name" cannot be applied: none of its operations "isNull" is applicable to the path "items.name"',
        ];

        yield 'null tests over a value every record has' => [
            DateFilter::new('createdAt')->setOperators([ExpressionOperatorEnum::IS_NULL, ExpressionOperatorEnum::IS_NOT_NULL]),
            new PathDescription('createdAt', PathCardinalityEnum::TO_ONE, PathValueTypeEnum::DATETIME, isNullable: false),
            'Filter "createdAt" cannot be applied: none of its operations "isNull", "isNotNull" is applicable to the path "createdAt"',
        ];
    }

    #[DataProvider('filterWithNoApplicableOperationDataProvider')]
    public function testFilterWithNoApplicableOperationIsRefused(
        AbstractFilter $filter,
        PathDescription $pathDescription,
        string $expectedMessage,
    ): void {
        $this->expectException(InvalidDatagridDeclarationException::class);
        $this->expectExceptionMessage($expectedMessage);

        $filter->resolveFor($this->createEnvironment([$pathDescription->path => $pathDescription]));
    }

    public function testFilterOverAnUnknownPathIsRefused(): void
    {
        $adapter = new CapturingAdapter($this->createStub(DataSourceInterface::class), [], false);

        $this->expectException(InvalidDatagridDeclarationException::class);
        $this->expectExceptionMessage('Filter "nope" cannot be applied: Path "nope" cannot be resolved');

        TextFilter::new('nope')->resolveFor(new FilterEnvironment($adapter, new ExpressionOperatorEnum(), new DateTimeZone('UTC')));
    }

    public function testRuleIsTranslatedIntoComparisonOfThePath(): void
    {
        $filter = $this->createResolvedFilter(TextFilter::new('author.fullName'));

        $this->assertEquals(
            Condition::contains('author.fullName', 'novak'),
            $filter->buildCondition($this->createRule(ExpressionOperatorEnum::CONTAINS, '  novak ')),
        );
    }

    /**
     * "Items is not X" means that no item is X — negating the operation itself would match a record with any
     * other item as well.
     */
    public function testNegationOverCollectionNegatesTheWholeCondition(): void
    {
        $filter = TextFilter::new('items.name');
        $filter->resolveFor($this->createEnvironment([
            'items.name' => new PathDescription('items.name', PathCardinalityEnum::TO_MANY, PathValueTypeEnum::STRING),
        ]));

        $this->assertEquals(
            Condition::not(Condition::equals('items.name', 'X')),
            $filter->buildCondition($this->createRule(ExpressionOperatorEnum::NOT_EQUALS, 'X')),
        );
        $this->assertEquals(
            Condition::contains('items.name', 'X'),
            $filter->buildCondition($this->createRule(ExpressionOperatorEnum::CONTAINS, 'X')),
        );
    }

    public function testNegationOverSingleValueStaysTheNegatingOperation(): void
    {
        $filter = $this->createResolvedFilter(TextFilter::new('name'));

        $this->assertEquals(
            Condition::notEquals('name', 'X'),
            $filter->buildCondition($this->createRule(ExpressionOperatorEnum::NOT_EQUALS, 'X')),
        );
    }

    public function testRuleOfAnOperationNotOfferedNarrowsNothing(): void
    {
        $filter = $this->createResolvedFilter(TextFilter::new('name')->setOperators([ExpressionOperatorEnum::EQUALS]));

        $this->assertNull($filter->buildCondition($this->createRule(ExpressionOperatorEnum::CONTAINS, 'x')));
        $this->assertNull($filter->buildCondition($this->createRule(null, 'x')));
    }

    public function testValueIsShapedByTheArityOfTheOperation(): void
    {
        $filter = $this->createResolvedFilter(NumericFilter::new('price'), PathValueTypeEnum::DECIMAL);

        $this->assertEquals(Condition::between('price', 1, 5), $filter->buildCondition($this->createRule(ExpressionOperatorEnum::BETWEEN, ['from' => 1, 'to' => 5])));
        $this->assertEquals(Condition::isNull('price'), $filter->buildCondition($this->createRule(ExpressionOperatorEnum::IS_NULL, 'ignored')));
        $this->assertNull($filter->buildCondition($this->createRule(ExpressionOperatorEnum::BETWEEN, ['from' => 1])));
        $this->assertNull($filter->buildCondition($this->createRule(ExpressionOperatorEnum::EQUALS, null)));
    }

    public function testValueFormOptionsOfTheDeclarationWin(): void
    {
        $filter = $this->createResolvedFilter(NumericFilter::new('price')->setValueFormOptions(['scale' => 2, 'required' => true]), PathValueTypeEnum::DECIMAL);

        $options = $filter->getValueFormOptions(ExpressionValueArityEnum::SINGLE);

        $this->assertSame(NumberType::class, $filter->getValueFormType(ExpressionValueArityEnum::SINGLE));
        $this->assertSame(2, $options['scale']);
        $this->assertTrue($options['required']);
    }

    private function createResolvedFilter(
        FilterInterface $filter,
        PathValueTypeEnum $valueType = PathValueTypeEnum::STRING,
    ): FilterInterface {
        $filter->resolveFor($this->createEnvironment([
            $filter->getPath() => new PathDescription($filter->getPath(), PathCardinalityEnum::TO_ONE, $valueType),
        ]));

        return $filter;
    }

    /**
     * @param array<string, \Shopsys\AdministrationBundle\Component\Datagrid\Path\PathDescription> $pathDescriptions
     */
    private function createEnvironment(array $pathDescriptions = []): FilterEnvironment
    {
        return new FilterEnvironment(
            new CapturingAdapter($this->createStub(DataSourceInterface::class), $pathDescriptions),
            new ExpressionOperatorEnum(),
            new DateTimeZone('Europe/Prague'),
        );
    }

    private function createRule(?string $operator, mixed $value): FilterRuleData
    {
        $rule = new FilterRuleData();
        $rule->filter = 'irrelevant';
        $rule->operator = $operator;
        $rule->value = $value;

        return $rule;
    }
}
