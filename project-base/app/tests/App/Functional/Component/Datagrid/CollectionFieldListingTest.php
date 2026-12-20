<?php

declare(strict_types=1);

namespace Tests\App\Functional\Component\Datagrid;

use App\Model\Category\Category;
use App\Model\Order\Order;
use Collator;
use Override;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\DatasourceRequest;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm\OrmAdapterFactory;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm\PathWalker;
use Shopsys\AdministrationBundle\Component\Datagrid\Adapter\Orm\ProxyQuery;
use Shopsys\AdministrationBundle\Component\Datagrid\Field\FieldDescriptor;
use Shopsys\FrameworkBundle\Model\Localization\Localization;
use Shopsys\FrameworkBundle\Model\Order\Item\OrderItem;
use Tests\App\Test\TransactionFunctionalTestCase;

class CollectionFieldListingTest extends TransactionFunctionalTestCase
{
    /**
     * @inject
     */
    private OrmAdapterFactory $ormAdapterFactory;

    /**
     * @inject
     */
    private Localization $localization;

    /**
     * The adapter resolves the locale of the translated fields from the current request.
     */
    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->createRequest();
    }

    public function testTranslatedValuesOfCollectionAreListedWithTheirRecord(): void
    {
        $locale = $this->localization->getCurrentLocaleForTranslatableEntities();

        $listedCategories = $this->ormAdapterFactory->create(Category::class)->getDatasource(
            new DatasourceRequest('id', [new FieldDescriptor('children.name')], null),
        )->getPaginatedRows()->getResults();

        $this->assertContains([], array_column($listedCategories, 'children.name'), 'The demo data have to contain a category without subcategories.');

        foreach ($listedCategories as $listedCategory) {
            $category = $this->em->find(Category::class, $listedCategory['id']);
            $childNames = array_map(static fn (Category $child): ?string => $child->getName($locale), $category->getChildren());

            $this->assertEqualsCanonicalizing(array_values(array_filter($childNames, static fn (?string $name): bool => $name !== null)), $listedCategory['children.name']);
        }
    }

    /**
     * The transport and the payment of an order have no catalogue number.
     */
    public function testRecordIsListedOnceWithItsValuesWithoutTheMissingOnes(): void
    {
        $paginationResult = $this->ormAdapterFactory->create(Order::class)->getDatasource(
            new DatasourceRequest('id', [new FieldDescriptor('items.catnum')], null),
        )->getPaginatedRows(10);
        $listedOrders = $paginationResult->getResults();

        $this->assertCount(10, array_unique(array_column($listedOrders, 'id')));
        $this->assertSame($this->em->getRepository(Order::class)->count(), $paginationResult->getTotalCount());

        foreach ($listedOrders as $listedOrder) {
            $order = $this->em->find(Order::class, $listedOrder['id']);
            $catnums = array_map(static fn (OrderItem $item): ?string => $item->getCatnum(), $order->getItems());

            $this->assertEqualsCanonicalizing(array_values(array_filter($catnums, static fn (?string $catnum): bool => $catnum !== null)), $listedOrder['items.catnum']);
        }
    }

    public function testEntitiesOfCollectionAreListedInTheOrderOfTheirIdentifiers(): void
    {
        $listedOrders = $this->ormAdapterFactory->create(Order::class)->getDatasource(
            new DatasourceRequest('id', [new FieldDescriptor('items'), new FieldDescriptor('items.order')], null),
        )->getPaginatedRows(10)->getResults();

        foreach ($listedOrders as $listedOrder) {
            // the listed entities are loaded first, the order and its items are not managed before
            $this->assertSame($listedOrder['items.order'][0], $listedOrder['items'][0]->getOrder());
            $this->assertNotNull($listedOrder['items.order'][0]->getStatus());

            $order = $this->em->find(Order::class, $listedOrder['id']);
            $items = $order->getItems();
            usort($items, static fn (OrderItem $first, OrderItem $second): int => $first->getId() <=> $second->getId());

            $this->assertSame($items, $listedOrder['items']);
            $this->assertSame(array_fill(0, count($items), $order), $listedOrder['items.order']);
        }
    }

    public function testValuesOfChainedCollectionsAreListed(): void
    {
        $listedOrders = $this->ormAdapterFactory->create(Order::class)->getDatasource(
            new DatasourceRequest('id', [new FieldDescriptor('items.relatedItems.id'), new FieldDescriptor('items.relatedItems')], null),
        )->getPaginatedRows(100)->getResults();
        $isAnyItemRelated = false;

        foreach ($listedOrders as $listedOrder) {
            $relatedItems = [];

            foreach ($this->em->find(Order::class, $listedOrder['id'])->getItems() as $item) {
                array_push($relatedItems, ...$item->getRelatedItems());
            }

            usort($relatedItems, static fn (OrderItem $first, OrderItem $second): int => $first->getId() <=> $second->getId());
            $isAnyItemRelated = $isAnyItemRelated || $relatedItems !== [];

            $this->assertSame(array_map(static fn (OrderItem $relatedItem): int => $relatedItem->getId(), $relatedItems), $listedOrder['items.relatedItems.id']);
            $this->assertSame($relatedItems, $listedOrder['items.relatedItems']);
        }

        $this->assertTrue($isAnyItemRelated, 'The demo orders have to contain related items.');
    }

    public function testTextValuesAreOrderedByTheCollationOfTheLocale(): void
    {
        $collator = new Collator($this->localization->getCurrentLocaleForTranslatableEntities());
        $listedOrders = $this->ormAdapterFactory->create(Order::class)->getDatasource(
            new DatasourceRequest('id', [new FieldDescriptor('items.name')], null),
        )->getPaginatedRows(100)->getResults();
        $isAnyCollatedOtherwiseThanByBytes = false;

        foreach ($listedOrders as $listedOrder) {
            $collatedNames = $listedOrder['items.name'];
            $collator->sort($collatedNames);
            $namesByBytes = $listedOrder['items.name'];
            sort($namesByBytes, SORT_STRING);
            $isAnyCollatedOtherwiseThanByBytes = $isAnyCollatedOtherwiseThanByBytes || $collatedNames !== $namesByBytes;

            $this->assertSame($collatedNames, $listedOrder['items.name']);
        }

        $this->assertTrue($isAnyCollatedOtherwiseThanByBytes, 'The demo orders have to contain item names the collation orders otherwise than the bytes, e.g. "Cash on delivery" and "CD-R".');
    }

    public function testValuesPostgresqlCannotOrderAreListed(): void
    {
        $listedCategories = $this->ormAdapterFactory->create(Category::class)->getDatasource(
            new DatasourceRequest('id', [new FieldDescriptor('children.automatedFilters')], null),
        )->getPaginatedRows()->getResults();

        foreach ($listedCategories as $listedCategory) {
            $children = $this->em->find(Category::class, $listedCategory['id'])->getChildren();
            $automatedFilters = array_map(static fn (Category $child): array => $child->getAutomatedFilters(), $children);

            $this->assertEqualsCanonicalizing($automatedFilters, $listedCategory['children.automatedFilters']);
        }
    }

    public function testValuesOfMoreRecordsThanPostgresqlTakesParametersAreFetched(): void
    {
        $order = $this->em->getRepository(Order::class)->findOneBy([]);
        $recordIdentifications = [...range(-70_000, -1), $order->getId()];
        $catnums = array_filter(array_map(static fn (OrderItem $item): ?string => $item->getCatnum(), $order->getItems()));

        $valuesByRecord = (new ProxyQuery(Order::class, $this->em, new PathWalker($this->em), $this->localization->getCurrentLocaleForTranslatableEntities()))
            ->createCollectionQuery('items.catnum', 'id')
            ->getValuesByRecord($recordIdentifications, []);

        $this->assertSame([$order->getId()], array_keys($valuesByRecord));
        $this->assertEqualsCanonicalizing(array_values($catnums), $valuesByRecord[$order->getId()]);
    }

    public function testValueRepeatedInCollectionIsListedForEveryRow(): void
    {
        $listedOrders = $this->ormAdapterFactory->create(Order::class)->getDatasource(
            new DatasourceRequest('id', [new FieldDescriptor('items.type')], null),
        )->getPaginatedRows(10)->getResults();
        $isAnyTypeRepeated = false;

        foreach ($listedOrders as $listedOrder) {
            $order = $this->em->find(Order::class, $listedOrder['id']);
            $types = array_map(static fn (OrderItem $item): string => $item->getType(), $order->getItems());
            $isAnyTypeRepeated = $isAnyTypeRepeated || count($types) !== count(array_unique($types));

            $this->assertEqualsCanonicalizing($types, $listedOrder['items.type']);
        }

        $this->assertTrue($isAnyTypeRepeated, 'The demo data have to contain an order with several items of the same type.');
    }

    public function testValuesOfCollectionAreTransformedAndCombinedAsTheList(): void
    {
        $listedOrders = $this->ormAdapterFactory->create(Order::class)->getDatasource(
            new DatasourceRequest('id', [
                new FieldDescriptor('items.catnum'),
                new FieldDescriptor('catnumCount', [
                    'property' => 'items.catnum',
                    'transform' => static fn (array $catnums): int => count($catnums),
                ]),
                new FieldDescriptor('numberWithCatnums', ['property' => ['number', 'items.catnum']]),
            ], null),
        )->getPaginatedRows(10)->getResults();

        $this->assertGreaterThan(0, max(array_column($listedOrders, 'catnumCount')), 'The demo orders have to contain products.');

        foreach ($listedOrders as $listedOrder) {
            $this->assertSame(count($listedOrder['items.catnum']), $listedOrder['catnumCount']);
            $this->assertSame($listedOrder['number'] . ' ' . implode(', ', $listedOrder['items.catnum']), $listedOrder['numberWithCatnums']);
        }
    }
}
