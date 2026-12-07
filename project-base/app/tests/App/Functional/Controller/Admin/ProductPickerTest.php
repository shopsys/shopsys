<?php

declare(strict_types=1);

namespace Tests\App\Functional\Controller\Admin;

use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Product\Product;
use Shopsys\FrameworkBundle\Model\AdvancedSearch\Filter\AdvancedSearchFilterInterface;
use Shopsys\FrameworkBundle\Model\Product\AdvancedSearch\Filter\ProductCatnumFilter;
use Symfony\Component\DomCrawler\Crawler;
use Tests\App\Test\ApplicationTestCase;

final class ProductPickerTest extends ApplicationTestCase
{
    private const int MAIN_VARIANT_PRODUCT_REFERENCE_ID = 69;

    public function testQuickSearchKeepsMainVariantsUnselectable(): void
    {
        $mainVariant = $this->getMainVariant();
        [$client, $crawler] = $this->openPickerWithoutMainVariants();

        $quickSearchForm = $crawler->filter('#quick button[type="submit"]')->form([
            'quick_search_form[text]' => $mainVariant->getCatnum(),
        ]);
        $crawler = $client->submit($quickSearchForm);

        $this->assertProductIsNotSelectable($crawler, $mainVariant);
    }

    public function testAdvancedSearchKeepsMainVariantsUnselectable(): void
    {
        $mainVariant = $this->getMainVariant();
        [$client, $crawler] = $this->openPickerWithoutMainVariants();

        $advancedSearchForm = $crawler->filter('#advanced input[type="submit"]')->form()->disableValidation();
        $advancedSearchForm->setValues([
            'as[0][subject]' => ProductCatnumFilter::NAME,
            'as[0][operator]' => AdvancedSearchFilterInterface::OPERATOR_CONTAINS,
            'as[0][value]' => $mainVariant->getCatnum(),
        ]);
        $crawler = $client->submit($advancedSearchForm);

        $this->assertProductIsNotSelectable($crawler, $mainVariant);
    }

    private function getMainVariant(): Product
    {
        $mainVariant = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . self::MAIN_VARIANT_PRODUCT_REFERENCE_ID, Product::class);
        $this->assertTrue($mainVariant->isMainVariant());

        return $mainVariant;
    }

    /**
     * @return array{\Symfony\Bundle\FrameworkBundle\KernelBrowser, \Symfony\Component\DomCrawler\Crawler}
     */
    private function openPickerWithoutMainVariants(): array
    {
        $client = $this->configureCurrentClient('admin', 'admin123');
        $client->catchExceptions(false);
        $crawler = $client->request('GET', '/admin/product-picker/pick-single/0/0');
        $this->assertResponseStatusCodeSame(200);

        return [$client, $crawler];
    }

    private function assertProductIsNotSelectable(Crawler $crawler, Product $product): void
    {
        $this->assertResponseStatusCodeSame(200);

        $productRow = $crawler->filter('tr')->reduce(
            static fn (Crawler $row): bool => str_contains($row->text(), $product->getCatnum()),
        );
        $this->assertCount(1, $productRow);
        $this->assertCount(0, $productRow->filter('[data-js-single-picker-window-select]'));
    }
}
