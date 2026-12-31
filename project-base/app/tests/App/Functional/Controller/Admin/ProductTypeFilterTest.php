<?php

declare(strict_types=1);

namespace Tests\App\Functional\Controller\Admin;

use App\DataFixtures\Demo\ProductDataFixture;
use PHPUnit\Framework\Attributes\DataProvider;
use Shopsys\FrameworkBundle\Model\AdvancedSearch\Filter\AdvancedSearchFilterInterface;
use Shopsys\FrameworkBundle\Model\Product\AdvancedSearch\Filter\ProductTypeFilter;
use Shopsys\FrameworkBundle\Model\Product\ProductTypeEnum;
use Tests\App\Test\ApplicationTestCase;

final class ProductTypeFilterTest extends ApplicationTestCase
{
    #[DataProvider('giftVoucherTypes')]
    public function testGiftVoucherType(string $type, string $expectedCatnum, string $excludedCatnum): void
    {
        $client = $this->configureCurrentClient('admin', 'admin123');
        $crawler = $client->request('GET', '/admin/product/list/', [
            'as' => [[
                'subject' => ProductTypeFilter::NAME,
                'operator' => AdvancedSearchFilterInterface::OPERATOR_IS,
                'value' => $type,
            ]],
        ]);

        $this->assertResponseStatusCodeSame(200);
        $rows = $crawler->filter('tbody')->text();
        $this->assertStringContainsString($expectedCatnum, $rows);
        $this->assertStringNotContainsString($excludedCatnum, $rows);
    }

    /**
     * @return iterable<string, array{string, string, string}>
     */
    public static function giftVoucherTypes(): iterable
    {
        yield 'electronic' => [
            ProductTypeEnum::TYPE_ELECTRONIC_GIFT_VOUCHER,
            ProductDataFixture::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_STANDALONE_300,
            ProductDataFixture::PRODUCT_CATNUM_PRINTED_GIFT_VOUCHER_STANDALONE_1000,
        ];

        yield 'printed' => [
            ProductTypeEnum::TYPE_PRINTED_GIFT_VOUCHER,
            ProductDataFixture::PRODUCT_CATNUM_PRINTED_GIFT_VOUCHER_STANDALONE_1000,
            ProductDataFixture::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_STANDALONE_300,
        ];
    }
}
