<?php

declare(strict_types=1);

namespace Tests\App\Functional\Component\Datagrid;

use App\DataFixtures\Demo\OrderDataFixture;
use App\Model\Order\Order;
use Closure;
use Override;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\DatasourceRequest;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm\OrmAdapter;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm\OrmAdapterFactory;
use Shopsys\AdministrationBundle\Component\Datagrid\Expression\ExpressionOperatorEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\Field\FieldDescriptor;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\FilterCollection;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\FilterPanel;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\FilterSetResolver;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\Form\FilterFormFactory;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\GuessedFilter;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\MoneyFilter;
use Shopsys\FrameworkBundle\Component\Money\Money;
use Symfony\Component\Form\FormError;
use Symfony\Component\Form\FormInterface;
use Tests\App\Test\TransactionFunctionalTestCase;

/**
 * The money input of the application turns the typed text into money, which the query compares with the money column.
 */
class MoneyFilterListingTest extends TransactionFunctionalTestCase
{
    private const string FIELD_NAME = 'totalPriceWithVat';

    /**
     * @inject
     */
    private OrmAdapterFactory $ormAdapterFactory;

    /**
     * @inject
     */
    private FilterSetResolver $filterSetResolver;

    /**
     * @inject
     */
    private FilterFormFactory $filterFormFactory;

    /**
     * The adapter resolves the locale of the translated fields from the current request.
     */
    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->createRequest();
    }

    public function testRangeOfAmountsNarrowsTheListedOrders(): void
    {
        $expectedOrderIds = $this->getIdsOfOrdersWhoseTotalPrice(
            static fn (Money $totalPrice): bool => $totalPrice->isGreaterThanOrEqualTo(Money::create('100.5'))
                && $totalPrice->isLessThanOrEqualTo(Money::create(10000)),
        );

        $this->assertSame(
            $expectedOrderIds,
            $this->listIdsOfOrdersFilteredBy(ExpressionOperatorEnum::BETWEEN, [
                'from' => '100,5',
                'to' => '10000',
            ]),
        );
    }

    public function testRangeOfAmountsFromGreaterBoundToSmallerOneIsInvalid(): void
    {
        $form = $this->createFilterForm(
            $this->resolveFilters($this->ormAdapterFactory->create(Order::class)),
            ExpressionOperatorEnum::BETWEEN,
            [
                'from' => '10000',
                'to' => '100,5',
            ],
        );

        $this->assertFalse($form->isValid());
        $this->assertSame(
            ['The From bound of the range must not be greater than the To bound.'],
            array_map(
                static fn (FormError $error): string => $error->getMessage(),
                iterator_to_array($form->get('groups')->get('0')->get('rules')->get('0')->get('value')->getErrors()),
            ),
        );
    }

    public function testAmountListsTheOrdersOfTheSameTotalPrice(): void
    {
        $totalPrice = $this->getReference(OrderDataFixture::ORDER_PREFIX . '1', Order::class)->getTotalPriceWithVat();
        $expectedOrderIds = $this->getIdsOfOrdersWhoseTotalPrice(
            static fn (Money $orderTotalPrice): bool => $orderTotalPrice->equals($totalPrice),
        );

        $this->assertSame(
            $expectedOrderIds,
            $this->listIdsOfOrdersFilteredBy(ExpressionOperatorEnum::EQUALS, $totalPrice->getAmount()),
        );
    }

    /**
     * @param string|array<string, string> $value The text typed by the administrator, a pair of bounds for a range
     * @return int[]
     */
    private function listIdsOfOrdersFilteredBy(string $operator, string|array $value): array
    {
        $adapter = $this->ormAdapterFactory->create(Order::class);
        $filters = $this->resolveFilters($adapter);
        $form = $this->createFilterForm($filters, $operator, $value);
        $this->assertTrue($form->isValid(), (string)$form->getErrors(true));

        $rows = $adapter->getDatasource(new DatasourceRequest('id', [$this->createField()], new FilterPanel($form, $filters)->createCondition()))
            ->getPaginatedRows()
            ->getResults();
        $orderIds = array_map(static fn (array $row): int => (int)$row['id'], $rows);
        sort($orderIds);

        return $orderIds;
    }

    private function createField(): FieldDescriptor
    {
        return new FieldDescriptor(self::FIELD_NAME, ['filterable' => true]);
    }

    private function resolveFilters(OrmAdapter $adapter): FilterCollection
    {
        $filters = $this->filterSetResolver->resolve($adapter, new FilterCollection()->add(new GuessedFilter($this->createField())));
        $this->assertInstanceOf(MoneyFilter::class, $filters->get(self::FIELD_NAME));

        return $filters;
    }

    /**
     * @param string|array<string, string> $value The text typed by the administrator, a pair of bounds for a range
     */
    private function createFilterForm(FilterCollection $filters, string $operator, string|array $value): FormInterface
    {
        return $this->filterFormFactory->createForm($filters, 'Order_filter', [
            'groups' => [['rules' => [['filter' => self::FIELD_NAME, 'operator' => $operator, 'value' => $value]]]],
        ]);
    }

    /**
     * @param \Closure(\Shopsys\FrameworkBundle\Component\Money\Money): bool $condition
     * @return int[]
     */
    private function getIdsOfOrdersWhoseTotalPrice(Closure $condition): array
    {
        $orderIds = [];
        $orders = $this->em->getRepository(Order::class)->findAll();

        foreach ($orders as $order) {
            if ($condition($order->getTotalPriceWithVat())) {
                $orderIds[] = $order->getId();
            }
        }

        $this->assertNotEmpty($orderIds, 'The demo data have to contain orders the condition matches.');
        $this->assertLessThan(count($orders), count($orderIds), 'The demo data have to contain orders the condition does not match.');
        sort($orderIds);

        return $orderIds;
    }
}
