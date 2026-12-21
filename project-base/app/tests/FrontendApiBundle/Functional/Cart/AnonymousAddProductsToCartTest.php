<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Cart;

use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Product\Product;
use App\Model\Product\ProductDataFactory;
use App\Model\Product\ProductFacade;
use Symfony\Component\Validator\Constraints\GreaterThan;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

class AnonymousAddProductsToCartTest extends GraphQlTestCase
{
    /**
     * @inject
     */
    private ProductFacade $productFacade;

    /**
     * @inject
     */
    private ProductDataFactory $productDataFactory;

    public function testProductsAreAddedToNewCart(): void
    {
        $firstProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);
        $secondProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '72', Product::class);

        $data = $this->addProductsToCart([
            ['productUuid' => $firstProduct->getUuid(), 'quantity' => 2],
            ['productUuid' => $secondProduct->getUuid(), 'quantity' => 3],
        ]);

        $this->assertSame([
            ['quantity' => 2, 'product' => ['uuid' => $firstProduct->getUuid()]],
            ['quantity' => 3, 'product' => ['uuid' => $secondProduct->getUuid()]],
        ], $data['items']);
        $this->assertSame([], $data['modifications']['multipleAddedProductModifications']['notAddedProductNames']);
    }

    public function testQuantityIsAddedOrSetInExistingCart(): void
    {
        $firstProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);
        $secondProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '72', Product::class);

        $cartUuid = $this->addProductsToCart([
            ['productUuid' => $firstProduct->getUuid(), 'quantity' => 2],
            ['productUuid' => $secondProduct->getUuid(), 'quantity' => 2],
        ])['uuid'];

        $data = $this->addProductsToCart([
            ['productUuid' => $firstProduct->getUuid(), 'quantity' => 3],
            ['productUuid' => $secondProduct->getUuid(), 'quantity' => 5, 'isAbsoluteQuantity' => true],
        ], $cartUuid);

        $this->assertSame($cartUuid, $data['uuid']);
        $this->assertSame([
            ['quantity' => 5, 'product' => ['uuid' => $firstProduct->getUuid()]],
            ['quantity' => 5, 'product' => ['uuid' => $secondProduct->getUuid()]],
        ], $data['items']);
    }

    public function testExplicitNullAbsoluteQuantityAddsQuantity(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $cartUuid = $this->addProductsToCart([
            ['productUuid' => $product->getUuid(), 'quantity' => 2],
        ])['uuid'];

        $data = $this->addProductsToCart([
            ['productUuid' => $product->getUuid(), 'quantity' => 3, 'isAbsoluteQuantity' => null],
        ], $cartUuid);

        $this->assertSame([
            ['quantity' => 5, 'product' => ['uuid' => $product->getUuid()]],
        ], $data['items']);
    }

    public function testSellingDeniedProductIsSkippedAndReportedByName(): void
    {
        $availableProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);
        $sellingDeniedProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '12', Product::class);
        $this->denySelling($sellingDeniedProduct);

        $data = $this->addProductsToCart([
            ['productUuid' => $sellingDeniedProduct->getUuid(), 'quantity' => 1],
            ['productUuid' => $availableProduct->getUuid(), 'quantity' => 1],
        ]);

        $this->assertSame([
            ['quantity' => 1, 'product' => ['uuid' => $availableProduct->getUuid()]],
        ], $data['items']);
        $this->assertSame(
            [$sellingDeniedProduct->getFullName($this->getLocaleForFirstDomain())],
            $data['modifications']['multipleAddedProductModifications']['notAddedProductNames'],
        );
    }

    public function testHiddenAndUnknownProductsAreSkippedWithoutName(): void
    {
        $availableProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);
        $hiddenProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '12', Product::class);
        $this->hideProduct($hiddenProduct);

        $data = $this->addProductsToCart([
            ['productUuid' => $hiddenProduct->getUuid(), 'quantity' => 1],
            ['productUuid' => '6c42d01c-b597-4afa-b58f-f792ff00b783', 'quantity' => 1],
            ['productUuid' => $availableProduct->getUuid(), 'quantity' => 1],
        ]);

        $this->assertSame([
            ['quantity' => 1, 'product' => ['uuid' => $availableProduct->getUuid()]],
        ], $data['items']);
        $this->assertSame([], $data['modifications']['multipleAddedProductModifications']['notAddedProductNames']);
    }

    public function testInvalidQuantityIsRejected(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AddProductsToCart.graphql', [
            'items' => [
                ['productUuid' => $product->getUuid(), 'quantity' => 0],
            ],
        ]);

        $this->assertArrayHasKey('errors', $response);

        $violations = $this->getErrorsExtensionValidationFromResponse($response);

        $this->assertArrayHasKey('input.items[0].quantity', $violations);
        $this->assertSame(GreaterThan::TOO_LOW_ERROR, $violations['input.items[0].quantity'][0]['code']);
    }

    public function testTooManyItemsAreRejected(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AddProductsToCart.graphql', [
            'items' => array_fill(0, 101, ['productUuid' => $product->getUuid(), 'quantity' => 1]),
        ]);

        $this->assertArrayHasKey('errors', $response);
        $this->assertSame('invalid-argument', $response['errors'][0]['extensions']['userCode']);
        $this->assertSame('At most 100 products can be added to the cart at once.', $response['errors'][0]['message']);
    }

    public function testItemsCountTowardsQueryComplexity(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AddProductsToCartTwice.graphql', [
            'items' => array_fill(0, 100, ['productUuid' => $product->getUuid(), 'quantity' => 1]),
        ]);

        $this->assertArrayHasKey('errors', $response);
        $this->assertStringStartsWith('Max query complexity should be', $response['errors'][0]['message']);
        $this->assertArrayNotHasKey('data', $response);
    }

    /**
     * @param array<int, array{productUuid: string, quantity: int, isAbsoluteQuantity?: bool|null}> $items
     * @return array<string, mixed>
     */
    private function addProductsToCart(array $items, ?string $cartUuid = null): array
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/AddProductsToCart.graphql', [
            'cartUuid' => $cartUuid,
            'items' => $items,
        ]);

        return $this->getResponseDataForGraphQlType($response, 'AddProductsToCart');
    }

    private function denySelling(Product $product): void
    {
        $productData = $this->productDataFactory->createFromProduct($product);
        $productData->sellingDenied = true;
        $this->productFacade->edit($product->getId(), $productData);
        $this->handleDispatchedRecalculationMessages();
    }

    private function hideProduct(Product $product): void
    {
        $productData = $this->productDataFactory->createFromProduct($product);
        $productData->hidden = true;
        $this->productFacade->edit($product->getId(), $productData);
        $this->handleDispatchedRecalculationMessages();
    }
}
