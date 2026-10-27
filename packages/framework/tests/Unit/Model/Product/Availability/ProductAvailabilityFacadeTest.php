<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Model\Product\Availability;

use DateTimeImmutable;
use DateTimeZone;
use Override;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Psr\Clock\ClockInterface;
use Shopsys\FrameworkBundle\Component\Cache\InMemoryCache;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\Domain\Config\DomainsConfigLoader;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Domain\DomainFactory;
use Shopsys\FrameworkBundle\Component\Localization\DateTimeFormatterInterface;
use Shopsys\FrameworkBundle\Component\Localization\DisplayTimeZoneProviderInterface;
use Shopsys\FrameworkBundle\Component\Setting\Setting;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Administrator\CurrentAdministrator;
use Shopsys\FrameworkBundle\Model\Order\Item\QuantifiedProduct;
use Shopsys\FrameworkBundle\Model\Product\Availability\AvailabilityStatusEnum;
use Shopsys\FrameworkBundle\Model\Product\Availability\ProductAvailabilityFacade;
use Shopsys\FrameworkBundle\Model\Product\Product;
use Shopsys\FrameworkBundle\Model\Product\ProductSellableVariantsProvider;
use Shopsys\FrameworkBundle\Model\Stock\ProductStockFacade;
use Shopsys\FrameworkBundle\Model\Stock\Stock;
use Shopsys\FrameworkBundle\Model\Store\Store;
use Shopsys\FrameworkBundle\Model\Store\StoreFacade;
use Tests\FrameworkBundle\Test\DomainConfigHelper;

/**
 * The display timezone is set to UTC in these tests, so all date strings can be read literally
 * with no timezone conversion in mind. The only exception is the dedicated
 * testDateValidityIsEvaluatedInDisplayTimezone(), which covers the display timezone handling itself.
 */
final class ProductAvailabilityFacadeTest extends TestCase
{
    private const string FORMATTED_DATE = 'Jul 20, 2026';

    private const int FEED_DELIVERY_DAYS_SETTING = 14;

    #[Override]
    protected function setUp(): void
    {
        $translatorStub = $this->createStub(Translator::class);
        $translatorStub->method('trans')
            ->willReturnCallback(
                static fn (string $id, array $parameters = []): string => strtr($id, $parameters),
            );
        ExtendedClassNameResolver::resolve(Translator::class)::injectSelf($translatorStub);
    }

    public function testPickupStockMustCoverSumOfSeparateRowsOfSameProduct(): void
    {
        $product = $this->createProduct(null);
        $stock = $this->createStub(Stock::class);
        $stock->method('getId')->willReturn(1);
        $stock->method('isEnabled')->willReturn(true);
        $store = $this->createStub(Store::class);
        $store->method('getStock')->willReturn($stock);
        $productStockFacade = $this->createStub(ProductStockFacade::class);
        $productStockFacade->method('getStockQuantitiesByProductsIndexedByProductIdAndStockId')->willReturn([1 => [1 => 1]]);
        $facade = $this->createProductAvailabilityFacade(true, '2026-07-12', 'UTC', $productStockFacade);

        self::assertFalse($facade->isTransferToStoreNeeded([new QuantifiedProduct($product, 1)], $store, 1));
        self::assertTrue($facade->isTransferToStoreNeeded([new QuantifiedProduct($product, 1), new QuantifiedProduct($product, 1)], $store, 1));
    }

    /**
     * @return iterable<string, array{now: string, expectedRestockingDate: string}>
     */
    public static function getEffectiveExpectedRestockingDateData(): iterable
    {
        yield 'date in the future' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => '2026-07-22 00:00:00',
        ];

        yield 'date still valid throughout the whole restocking day' => [
            'now' => '2026-07-12 22:00:00',
            'expectedRestockingDate' => '2026-07-12 00:00:00',
        ];
    }

    #[DataProvider('getEffectiveExpectedRestockingDateData')]
    public function testEffectiveExpectedRestockingDateIsReturnedWhenOutOfStockWithValidDate(
        string $now,
        string $expectedRestockingDate,
    ): void {
        $restockingDate = $this->createDate($expectedRestockingDate);
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(false, $now);
        $product = $this->createProduct($restockingDate);

        $effectiveDate = $productAvailabilityFacade->findEffectiveExpectedRestockingDate($product, Domain::FIRST_DOMAIN_ID);

        $this->assertSame($restockingDate, $effectiveDate);
    }

    /**
     * @return iterable<string, array{now: string, expectedRestockingDate: string|null, isProductAvailableOnDomain: bool}>
     */
    public static function getIneffectiveExpectedRestockingDateData(): iterable
    {
        yield 'product is in stock even with a future date' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => '2026-07-22 00:00:00',
            'isProductAvailableOnDomain' => true,
        ];

        yield 'date is not filled' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => null,
            'isProductAvailableOnDomain' => false,
        ];

        yield 'date has passed' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => '2026-07-10 00:00:00',
            'isProductAvailableOnDomain' => false,
        ];

        yield 'date has passed at midnight' => [
            'now' => '2026-07-13 00:30:00',
            'expectedRestockingDate' => '2026-07-12 00:00:00',
            'isProductAvailableOnDomain' => false,
        ];
    }

    #[DataProvider('getIneffectiveExpectedRestockingDateData')]
    public function testEffectiveExpectedRestockingDateIsNull(
        string $now,
        ?string $expectedRestockingDate,
        bool $isProductAvailableOnDomain,
    ): void {
        $restockingDate = $expectedRestockingDate === null ? null : $this->createDate($expectedRestockingDate);
        $productAvailabilityFacade = $this->createProductAvailabilityFacade($isProductAvailableOnDomain, $now);
        $product = $this->createProduct($restockingDate);

        $effectiveDate = $productAvailabilityFacade->findEffectiveExpectedRestockingDate($product, Domain::FIRST_DOMAIN_ID);

        $this->assertNull($effectiveDate);
    }

    public function testDateValidityIsEvaluatedInDisplayTimezone(): void
    {
        // 22:30 UTC on the restocking day, but already 00:30 the next day in the Europe/Prague display timezone
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(
            false,
            '2026-07-12 22:30:00',
            'Europe/Prague',
        );
        $product = $this->createProduct($this->createDate('2026-07-12 00:00:00'));

        $effectiveDate = $productAvailabilityFacade->findEffectiveExpectedRestockingDate($product, Domain::FIRST_DOMAIN_ID);

        $this->assertNull($effectiveDate);
    }

    public function testValidExpectedRestockingDateIsReturnedEvenWhenProductIsInStock(): void
    {
        $restockingDate = $this->createDate('2026-07-22 00:00:00');
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(true, '2026-07-12 12:00:00');
        $product = $this->createProduct($restockingDate);

        $validDate = $productAvailabilityFacade->findValidExpectedRestockingDate($product, Domain::FIRST_DOMAIN_ID);

        $this->assertSame($restockingDate, $validDate);
    }

    public function testValidExpectedRestockingDateIsNullWhenDateHasPassed(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(true, '2026-07-12 12:00:00');
        $product = $this->createProduct($this->createDate('2026-07-10 00:00:00'));

        $validDate = $productAvailabilityFacade->findValidExpectedRestockingDate($product, Domain::FIRST_DOMAIN_ID);

        $this->assertNull($validDate);
    }

    public function testAvailabilityStatusIsExpectedRestockWhenOutOfStockWithValidDate(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(false, '2026-07-12 12:00:00');
        $product = $this->createProduct($this->createDate('2026-07-22 00:00:00'));

        $availability = $productAvailabilityFacade->getProductAvailabilityInfoByProduct($product, Domain::FIRST_DOMAIN_ID);

        $this->assertSame(AvailabilityStatusEnum::EXPECTED_RESTOCK, $availability->status);
    }

    public function testAvailabilityInfoIgnoresPassedRestockingDateGivenDirectly(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(false, '2026-07-12 12:00:00');

        $availability = $productAvailabilityFacade->createProductAvailabilityInfo(
            false,
            $this->createDate('2026-07-10 00:00:00'),
            Domain::FIRST_DOMAIN_ID,
        );

        $this->assertSame(AvailabilityStatusEnum::OUT_OF_STOCK, $availability->status);
        $this->assertSame('Out of stock', $availability->name);
    }

    public function testAvailabilityStatusStaysOutOfStockWhenDateHasPassed(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(false, '2026-07-12 12:00:00');
        $product = $this->createProduct($this->createDate('2026-07-10 00:00:00'));

        $availability = $productAvailabilityFacade->getProductAvailabilityInfoByProduct($product, Domain::FIRST_DOMAIN_ID);

        $this->assertSame(AvailabilityStatusEnum::OUT_OF_STOCK, $availability->status);
    }

    public function testAvailabilityStatusStaysInStockRegardlessOfDate(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(true, '2026-07-12 12:00:00');
        $product = $this->createProduct($this->createDate('2026-07-22 00:00:00'));

        $availability = $productAvailabilityFacade->getProductAvailabilityInfoByProduct($product, Domain::FIRST_DOMAIN_ID);

        $this->assertSame(AvailabilityStatusEnum::IN_STOCK, $availability->status);
    }

    public function testElectronicGiftVoucherIsDigitalEvenWhenOutOfStock(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(false, '2026-07-12 12:00:00');
        $product = $this->createElectronicGiftVoucherProduct();

        $availability = $productAvailabilityFacade->getProductAvailabilityInfoByProduct($product, Domain::FIRST_DOMAIN_ID);

        $this->assertSame(AvailabilityStatusEnum::DIGITAL, $availability->status);
    }

    public function testElectronicGiftVoucherIsAvailableEvenWhenOutOfStock(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(false, '2026-07-12 12:00:00');
        $product = $this->createElectronicGiftVoucherProduct();

        $this->assertTrue($productAvailabilityFacade->isProductAvailableOnDomainCached($product, Domain::FIRST_DOMAIN_ID));
    }

    public function testElectronicGiftVoucherQuantityIsNeverClampedByStock(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(false, '2026-07-12 12:00:00');
        $product = $this->createElectronicGiftVoucherProduct();

        $this->assertSame(0, $productAvailabilityFacade->getNotOnStockQuantity($product, Domain::FIRST_DOMAIN_ID, 10));
    }

    public function testNotOnStockQuantitiesOfProductsAreCalculatedFromOneStockQuantitiesLoad(): void
    {
        $productWithLowStock = $this->createVariantStub(2, false);
        $productWithEnoughStock = $this->createVariantStub(3, false);
        $productStockFacadeMock = $this->createMock(ProductStockFacade::class);
        $productStockFacadeMock->expects($this->once())
            ->method('getGroupedStockQuantitiesByProductsAndDomainIdIndexedByProductId')
            ->with($this->identicalTo([$productWithLowStock, $productWithEnoughStock]), Domain::FIRST_DOMAIN_ID)
            ->willReturn([2 => 3, 3 => 10]);
        $productAvailabilityFacade = $this->createProductAvailabilityFacadeWithProductStockFacade($productStockFacadeMock, [], '2026-07-12 12:00:00');
        $products = [
            $this->createMainVariantStub(),
            $productWithLowStock,
            $productWithEnoughStock,
            $this->createVariantStub(4, true),
        ];

        $notOnStockQuantitiesIndexedByProductId = $productAvailabilityFacade->getNotOnStockQuantitiesIndexedByProductId(
            $products,
            Domain::FIRST_DOMAIN_ID,
            5,
        );

        $this->assertSame([10 => null, 4 => 0, 2 => 2, 3 => 0], $notOnStockQuantitiesIndexedByProductId);
    }

    public function testMainVariantWithOnlyElectronicVariantsIsDigital(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacadeWithVariants(
            [$this->createVariantStub(11, true), $this->createVariantStub(12, true)],
            [11 => 0, 12 => 0],
            '2026-07-12 12:00:00',
        );

        $availability = $productAvailabilityFacade->getProductAvailabilityInfoByProduct(
            $this->createMainVariantStub(),
            Domain::FIRST_DOMAIN_ID,
        );

        $this->assertSame(AvailabilityStatusEnum::DIGITAL, $availability->status);
    }

    public function testMixedMainVariantIsInStockWhenNonElectronicVariantHasStock(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacadeWithVariants(
            [$this->createVariantStub(11, true), $this->createVariantStub(12, false)],
            [12 => 5],
            '2026-07-12 12:00:00',
        );

        $availability = $productAvailabilityFacade->getProductAvailabilityInfoByProduct(
            $this->createMainVariantStub(),
            Domain::FIRST_DOMAIN_ID,
        );

        $this->assertSame(AvailabilityStatusEnum::IN_STOCK, $availability->status);
    }

    public function testMixedMainVariantStaysInStockWhenNonElectronicVariantHasNoStock(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacadeWithVariants(
            [$this->createVariantStub(11, true), $this->createVariantStub(12, false)],
            [12 => 0],
            '2026-07-12 12:00:00',
        );

        $availability = $productAvailabilityFacade->getProductAvailabilityInfoByProduct(
            $this->createMainVariantStub(),
            Domain::FIRST_DOMAIN_ID,
        );

        $this->assertSame(AvailabilityStatusEnum::IN_STOCK, $availability->status);
    }

    public function testMainVariantWithoutElectronicVariantsIsOutOfStockWhenNoVariantHasStock(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacadeWithVariants(
            [$this->createVariantStub(11, false), $this->createVariantStub(12, false)],
            [11 => 0, 12 => 0],
            '2026-07-12 12:00:00',
        );

        $availability = $productAvailabilityFacade->getProductAvailabilityInfoByProduct(
            $this->createMainVariantStub(),
            Domain::FIRST_DOMAIN_ID,
        );

        $this->assertSame(AvailabilityStatusEnum::OUT_OF_STOCK, $availability->status);
    }

    /**
     * @return iterable<string, array{now: string, expectedRestockingDate: string|null, expectedDaysOrDate: int|string}>
     */
    public static function getDaysOrDateForFeedsData(): iterable
    {
        yield 'number of days when the dispatch time is within the limit' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => '2026-07-15 00:00:00',
            'expectedDaysOrDate' => 3,
        ];

        yield 'zero days on the restocking day itself' => [
            'now' => '2026-07-12 22:00:00',
            'expectedRestockingDate' => '2026-07-12 00:00:00',
            'expectedDaysOrDate' => 0,
        ];

        yield 'restocking date when the dispatch time exceeds the limit' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => '2026-07-22 00:00:00',
            'expectedDaysOrDate' => '2026-07-22',
        ];

        yield 'number of days from the setting stays numeric when the date is not filled' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => null,
            'expectedDaysOrDate' => self::FEED_DELIVERY_DAYS_SETTING,
        ];

        yield 'number of days from the setting stays numeric when the date has passed' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => '2026-07-10 00:00:00',
            'expectedDaysOrDate' => self::FEED_DELIVERY_DAYS_SETTING,
        ];
    }

    #[DataProvider('getDaysOrDateForFeedsData')]
    public function testProductAvailabilityDaysOrDateForFeedsWhenOutOfStock(
        string $now,
        ?string $expectedRestockingDate,
        int|string $expectedDaysOrDate,
    ): void {
        $restockingDate = $expectedRestockingDate === null ? null : $this->createDate($expectedRestockingDate);
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(false, $now);
        $product = $this->createProduct($restockingDate);

        $daysOrDate = $productAvailabilityFacade->getProductAvailabilityDaysOrDateForFeedsByDomainId(
            $product,
            Domain::FIRST_DOMAIN_ID,
        );

        $this->assertSame($expectedDaysOrDate, $daysOrDate);
    }

    public function testProductAvailabilityDaysOrDateForFeedsIsZeroWhenInStock(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(true, '2026-07-12 12:00:00');
        $product = $this->createProduct($this->createDate('2026-07-22 00:00:00'));

        $daysOrDate = $productAvailabilityFacade->getProductAvailabilityDaysOrDateForFeedsByDomainId(
            $product,
            Domain::FIRST_DOMAIN_ID,
        );

        $this->assertSame(0, $daysOrDate);
    }

    /**
     * @return iterable<string, array{now: string, expectedRestockingDate: string|null, isProductAvailableOnDomain: bool, expectedDays: int|null}>
     */
    public static function getDaysUntilExpectedRestockingData(): iterable
    {
        yield 'days until a future date' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => '2026-07-22 00:00:00',
            'isProductAvailableOnDomain' => false,
            'expectedDays' => 10,
        ];

        yield 'zero days on the restocking day itself' => [
            'now' => '2026-07-12 22:00:00',
            'expectedRestockingDate' => '2026-07-12 00:00:00',
            'isProductAvailableOnDomain' => false,
            'expectedDays' => 0,
        ];

        yield 'null when the product is in stock even with a future date' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => '2026-07-22 00:00:00',
            'isProductAvailableOnDomain' => true,
            'expectedDays' => null,
        ];

        yield 'null when the date is not filled' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => null,
            'isProductAvailableOnDomain' => false,
            'expectedDays' => null,
        ];

        yield 'null when the date has passed' => [
            'now' => '2026-07-12 12:00:00',
            'expectedRestockingDate' => '2026-07-10 00:00:00',
            'isProductAvailableOnDomain' => false,
            'expectedDays' => null,
        ];
    }

    #[DataProvider('getDaysUntilExpectedRestockingData')]
    public function testFindDaysUntilExpectedRestocking(
        string $now,
        ?string $expectedRestockingDate,
        bool $isProductAvailableOnDomain,
        ?int $expectedDays,
    ): void {
        $restockingDate = $expectedRestockingDate === null ? null : $this->createDate($expectedRestockingDate);
        $productAvailabilityFacade = $this->createProductAvailabilityFacade($isProductAvailableOnDomain, $now);
        $product = $this->createProduct($restockingDate);

        $days = $productAvailabilityFacade->findDaysUntilExpectedRestocking($product, Domain::FIRST_DOMAIN_ID);

        $this->assertSame($expectedDays, $days);
    }

    public function testAvailabilityInformationUsesExpectedRestockTextWhenDateIsEffective(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(false, '2026-07-12 12:00:00');
        $product = $this->createProduct($this->createDate('2026-07-22 00:00:00'));

        $availability = $productAvailabilityFacade->getProductAvailabilityInfoByProduct($product, Domain::FIRST_DOMAIN_ID);

        $this->assertSame('Expecting ' . self::FORMATTED_DATE, $availability->name);
    }

    public function testAvailabilityInformationStaysOutOfStockWhenDateHasPassed(): void
    {
        $productAvailabilityFacade = $this->createProductAvailabilityFacade(false, '2026-07-12 12:00:00');
        $product = $this->createProduct($this->createDate('2026-07-10 00:00:00'));

        $availability = $productAvailabilityFacade->getProductAvailabilityInfoByProduct($product, Domain::FIRST_DOMAIN_ID);

        $this->assertSame('Out of stock', $availability->name);
    }

    private function createDate(string $dateTime): DateTimeImmutable
    {
        return new DateTimeImmutable($dateTime, new DateTimeZone('UTC'));
    }

    private function createProductAvailabilityFacade(
        bool $isProductAvailableOnDomain,
        string $now,
        string $displayTimezone = 'UTC',
        ?ProductStockFacade $productStockFacade = null,
    ): ProductAvailabilityFacade {
        $settingStub = $this->createStub(Setting::class);
        $settingStub->method('getForDomain')->willReturn(self::FEED_DELIVERY_DAYS_SETTING);

        if ($productStockFacade === null) {
            $productStockFacade = $this->createStub(ProductStockFacade::class);
            $productStockFacade->method('isProductAvailableOnDomain')->willReturn($isProductAvailableOnDomain);
        }

        $clockStub = $this->createStub(ClockInterface::class);
        $clockStub->method('now')->willReturn($this->createDate($now));

        $dateTimeFormatterStub = $this->createStub(DateTimeFormatterInterface::class);
        $dateTimeFormatterStub->method('format')->willReturn(self::FORMATTED_DATE);

        $displayTimeZoneProviderStub = $this->createStub(DisplayTimeZoneProviderInterface::class);
        $displayTimeZoneProviderStub->method('getDisplayTimeZoneByDomainId')
            ->willReturn(new DateTimeZone($displayTimezone));

        return new ProductAvailabilityFacade(
            $settingStub,
            $productStockFacade,
            $this->createStub(StoreFacade::class),
            $this->createDomain(),
            new InMemoryCache(),
            $clockStub,
            $dateTimeFormatterStub,
            $displayTimeZoneProviderStub,
            $this->createStub(ProductSellableVariantsProvider::class),
        );
    }

    private function createProduct(?DateTimeImmutable $expectedRestockingDate): Product
    {
        $productStub = $this->createStub(Product::class);
        $productStub->method('getId')->willReturn(1);
        $productStub->method('isMainVariant')->willReturn(false);
        $productStub->method('isElectronicGiftVoucher')->willReturn(false);
        $productStub->method('getExpectedRestockingDate')->willReturn($expectedRestockingDate);

        return $productStub;
    }

    private function createElectronicGiftVoucherProduct(): Product
    {
        $productStub = $this->createStub(Product::class);
        $productStub->method('getId')->willReturn(1);
        $productStub->method('isMainVariant')->willReturn(false);
        $productStub->method('isElectronicGiftVoucher')->willReturn(true);

        return $productStub;
    }

    private function createMainVariantStub(): Product
    {
        $productStub = $this->createStub(Product::class);
        $productStub->method('getId')->willReturn(10);
        $productStub->method('isMainVariant')->willReturn(true);

        return $productStub;
    }

    private function createVariantStub(int $id, bool $isElectronicGiftVoucher): Product
    {
        $productStub = $this->createStub(Product::class);
        $productStub->method('getId')->willReturn($id);
        $productStub->method('isElectronicGiftVoucher')->willReturn($isElectronicGiftVoucher);

        return $productStub;
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Product\Product[] $variants
     * @param array<int, int> $stockQuantitiesByProductId
     */
    private function createProductAvailabilityFacadeWithVariants(
        array $variants,
        array $stockQuantitiesByProductId,
        string $now,
    ): ProductAvailabilityFacade {
        $productStockFacadeStub = $this->createStub(ProductStockFacade::class);
        $productStockFacadeStub->method('getGroupedStockQuantitiesByProductsAndDomainIdIndexedByProductId')
            ->willReturn($stockQuantitiesByProductId);

        return $this->createProductAvailabilityFacadeWithProductStockFacade($productStockFacadeStub, $variants, $now);
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Product\Product[] $variants
     */
    private function createProductAvailabilityFacadeWithProductStockFacade(
        ProductStockFacade $productStockFacade,
        array $variants,
        string $now,
    ): ProductAvailabilityFacade {
        $settingStub = $this->createStub(Setting::class);
        $settingStub->method('getForDomain')->willReturn(self::FEED_DELIVERY_DAYS_SETTING);

        $clockStub = $this->createStub(ClockInterface::class);
        $clockStub->method('now')->willReturn($this->createDate($now));

        $displayTimeZoneProviderStub = $this->createStub(DisplayTimeZoneProviderInterface::class);
        $displayTimeZoneProviderStub->method('getDisplayTimeZoneByDomainId')->willReturn(new DateTimeZone('UTC'));

        $productSellableVariantsProviderStub = $this->createStub(ProductSellableVariantsProvider::class);
        $productSellableVariantsProviderStub->method('getVariantsForDefaultPricingGroup')->willReturn($variants);

        return new ProductAvailabilityFacade(
            $settingStub,
            $productStockFacade,
            $this->createStub(StoreFacade::class),
            $this->createDomain(),
            new InMemoryCache(),
            $clockStub,
            $this->createStub(DateTimeFormatterInterface::class),
            $displayTimeZoneProviderStub,
            $productSellableVariantsProviderStub,
        );
    }

    private function createDomain(): Domain
    {
        $loader = $this->createStub(DomainsConfigLoader::class);
        $loader->method('loadDomainConfigsFromYaml')->willReturn([DomainConfigHelper::getDomainConfig()]);

        return (new DomainFactory($loader, $this->createStub(Setting::class), $this->createStub(CurrentAdministrator::class)))
            ->create('domains.yaml', 'domains_urls.yaml');
    }
}
