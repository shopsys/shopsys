<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Image;

use App\DataFixtures\Demo\CategoryDataFixture;
use Override;
use Shopsys\FrameworkBundle\Component\String\TransformStringHelper;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Product\Product;
use Shopsys\FrameworkBundle\Model\Product\ProductFacade;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

class ProductImagesTest extends GraphQlTestCase
{
    private Product $product;

    /**
     * @inject
     */
    private ProductFacade $productFacade;

    /**
     * @inject
     */
    private TransformStringHelper $transformStringHelper;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->product = $this->productFacade->getById(1);
    }

    public function testFirstProductWithAllImages(): void
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/ProductQuery.graphql', [
            'productUuid' => $this->product->getUuid(),
        ]);
        $responseData = $this->getResponseDataForGraphQlType($response, 'product');

        $allImages = [
            $this->getExpectedProductImage(1, 'Front view of %productName%'),
            $this->getExpectedProductImage(64, 'Remote control of %productName%'),
        ];

        $expectedData = [
            'images' => $allImages,
            'mainImage' => $allImages[0],
        ];

        $this->assertSame($expectedData, $responseData);
    }

    public function testFirstTwoProductsWithAllImagesAndCategoriesWithAllImages(): void
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/ProductsQuery.graphql', [
            'first' => 2,
        ]);
        $responseData = $this->getResponseDataForGraphQlType($response, 'products');

        $edges = $responseData['edges'];
        $this->assertCount(2, $edges);

        $this->assertSame([], $edges[0]['node']['images']);
        $this->assertProductCategories($this->getExpectedFirstProductCategories(), $edges[0]['node']['categories']);

        $this->assertSame(
            [
                $this->getExpectedProductImage(1, 'Front view of %productName%'),
                $this->getExpectedProductImage(64, 'Remote control of %productName%'),
            ],
            $edges[1]['node']['images'],
        );
        $this->assertProductCategories($this->getExpectedSecondProductCategories(), $edges[1]['node']['categories']);
    }

    public function testFirstTwoProductsImagesCount(): void
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/ProductImagesCountQuery.graphql', [
            'first' => 2,
        ]);
        $responseData = $this->getResponseDataForGraphQlType($response, 'products');

        $this->assertSame(
            [
                'edges' => [
                    ['node' => ['imagesCount' => 0]],
                    ['node' => ['imagesCount' => 2]],
                ],
            ],
            $responseData,
        );
    }

    /**
     * @return array{url: string, name: string}
     */
    private function getExpectedProductImage(int $imageId, string $nameTranslationKey): array
    {
        $locale = $this->getFirstDomainLocale();
        $productName = t('22" Sencor SLE 22F46DM4 HELLO KITTY', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        $productSlug = $this->transformStringHelper->createFriendlyUrlSlug($productName);
        $imageName = t(
            $nameTranslationKey,
            ['%productName%' => $this->product->getFullName($locale)],
            Translator::DATA_FIXTURES_TRANSLATION_DOMAIN,
            $locale,
        );

        return [
            'url' => $this->getBaseUrlPath('/content-test/images/product/' . $productSlug . '_' . $imageId . '.jpg'),
            'name' => $imageName,
        ];
    }

    /**
     * @return array{url: string, name: string}
     */
    private function getExpectedCategoryImage(
        string $categoryTranslationKey,
        string $categoryName,
        int $imageId,
    ): array {
        $translatedCategoryName = t(
            $categoryTranslationKey,
            [],
            Translator::DATA_FIXTURES_TRANSLATION_DOMAIN,
            $this->getFirstDomainLocale(),
        );
        $categorySlug = $this->transformStringHelper->createFriendlyUrlSlug($translatedCategoryName);

        return [
            'url' => $this->getBaseUrlPath('/content-test/images/category/' . $categorySlug . '_' . $imageId . '.jpg'),
            'name' => $categoryName,
        ];
    }

    /**
     * @param list<array{images: list<array{url: string, name: string}>}> $expectedCategories
     * @param list<array{images: list<array{url: string, name: string}>}> $actualCategories
     */
    private function assertProductCategories(array $expectedCategories, array $actualCategories): void
    {
        sort($expectedCategories);
        sort($actualCategories);

        $this->assertSame($expectedCategories, $actualCategories);
    }

    private function getExpectedFirstProductCategories(): array
    {
        return [
            [
                'images' => [
                    $this->getExpectedCategoryImage('Books', CategoryDataFixture::CATEGORY_BOOKS, 75),
                ],
            ],
            [
                'images' => [
                    $this->getExpectedCategoryImage(
                        'Personal Computers & accessories',
                        CategoryDataFixture::CATEGORY_PC,
                        72,
                    ),
                ],
            ],
        ];
    }

    private function getExpectedSecondProductCategories(): array
    {
        return [
            [
                'images' => [
                    $this->getExpectedCategoryImage(
                        'Electronics',
                        CategoryDataFixture::CATEGORY_ELECTRONICS,
                        68,
                    ),
                ],
            ],
            [
                'images' => [
                    $this->getExpectedCategoryImage('TV, audio', CategoryDataFixture::CATEGORY_TV, 69),
                ],
            ],
            [
                'images' => [
                    $this->getExpectedCategoryImage(
                        'Personal Computers & accessories',
                        CategoryDataFixture::CATEGORY_PC,
                        72,
                    ),
                ],
            ],
        ];
    }
}
