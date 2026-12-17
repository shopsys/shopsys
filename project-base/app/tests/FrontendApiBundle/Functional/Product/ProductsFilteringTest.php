<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Product;

use App\DataFixtures\Demo\BrandDataFixture;
use App\DataFixtures\Demo\CategoryDataFixture;
use App\DataFixtures\Demo\FlagDataFixture;
use App\DataFixtures\Demo\ParameterDataFixture;
use App\Model\Category\Category;
use App\Model\Product\Brand\Brand;
use App\Model\Product\Flag\Flag;
use Override;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Product\Parameter\Parameter;
use Shopsys\FrameworkBundle\Model\Product\Parameter\ParameterFacade;

class ProductsFilteringTest extends ProductsGraphQlTestCase
{
    private string $firstDomainLocale;

    #[Override]
    public function setUp(): void
    {
        parent::setUp();

        $this->firstDomainLocale = $this->getLocaleForFirstDomain();
    }

    public function testFilterByBrand(): void
    {
        $brand = $this->getReference(BrandDataFixture::BRAND_APPLE, Brand::class);

        $query = '
            query {
                products (first: 1, filter: { brands: ["' . $brand->getUuid() . '"] }) {
                    edges {
                        node {
                            name
                        }
                    }
                }
            }
        ';

        $productsExpected = [
            ['name' => t('Apple iPhone 5S 64GB, gold', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
        ];

        $this->assertProducts($query, 'products', $productsExpected);
    }

    public function testFilterByFlag(): void
    {
        $flag = $this->getReference(FlagDataFixture::FLAG_PRODUCT_ACTION, Flag::class);

        $query = '
            query {
                products (first: 1, filter: { flags: ["' . $flag->getUuid() . '"] }) {
                    edges {
                        node {
                            name
                        }
                    }
                }
            }
        ';

        $productsExpected = [
            ['name' => t('22" Sencor SLE 22F46DM4 HELLO KITTY', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
        ];

        $this->assertProducts($query, 'products', $productsExpected);
    }

    public function testFilterByMinimalPrice(): void
    {
        $minimalPrice = $this->getFormattedMoneyAmountWithVatConvertedToDomainDefaultCurrency('75000');

        $query = '
            query {
                products (first: 1, filter: { minimalPrice: "' . $minimalPrice . '" }) {
                    edges {
                        node {
                            name
                        }
                    }
                }
            }
        ';

        $productsExpected = [
            ['name' => t('OKI MC861cdxm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
        ];

        $this->assertProducts($query, 'products', $productsExpected);
    }

    public function testFilterByMaximalPrice(): void
    {
        $maximalPrice = $this->getFormattedMoneyAmountConvertedToDomainDefaultCurrency('2500');

        $query = '
            query {
                products (last: 2, filter: { maximalPrice: "' . $maximalPrice . '" }, orderingMode: PRICE_DESC) {
                    edges {
                        node {
                            name
                        }
                    }
                }
            }
        ';

        $productsExpected = [
            ['name' => t(
                'Sencor SDB 4002M4',
                [],
                Translator::DATA_FIXTURES_TRANSLATION_DOMAIN,
                $this->firstDomainLocale,
            )],
            ['name' => t(
                '47" LG 47LA790V (FHD)',
                [],
                Translator::DATA_FIXTURES_TRANSLATION_DOMAIN,
                $this->firstDomainLocale,
            )],
        ];

        $this->assertProducts($query, 'products', $productsExpected);
    }

    public function testFilterOnlyInStock(): void
    {
        $query = '
            query {
                products (first: 100, filter: { onlyInStock: true }) {
                    edges {
                        node {
                            name
                        }
                    }
                }
            }
        ';

        $productsNotExpected = [
            ['name' => t('D-link', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Samsung Galaxy Core 2 (SM-G355) - black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Samsung Galaxy Core Plus (SM-G350) - white', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Apple iPhone 5S 64GB, gold', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('HTC Desire 816 White', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Million-euro toilet paper', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Pot holder, black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t(
                'Reflective tape for safe movement on the road',
                [],
                Translator::DATA_FIXTURES_TRANSLATION_DOMAIN,
                $this->firstDomainLocale,
            )],
        ];

        $this->assertProducts($query, 'products', $productsNotExpected, false);
    }

    public function testFilterByParameter(): void
    {
        $category = $this->getReference(CategoryDataFixture::CATEGORY_ELECTRONICS, Category::class);

        $parameterFacade = self::getContainer()->get(ParameterFacade::class);
        $parameter = $parameterFacade->getById($this->getReference(ParameterDataFixture::PARAM_GAMING_MOUSE, Parameter::class)->getId());

        $parameterValue = $parameterFacade->getParameterValueByValueTextAndLocale(
            t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale),
            $this->firstDomainLocale,
        );

        $query = '
            query {
                category (uuid: "' . $category->getUuid() . '") {
                    products (
                        first: 1,
                        filter: {
                            parameters: [
                                {
                                    parameter: "' . $parameter->getUuid() . '",
                                    values: [
                                        "' . $parameterValue->getUuid() . '"
                                    ]
                                }
                            ]
                        }
                    ) {
                        edges {
                            node {
                                name
                            }
                        }
                    },
                }
            }
        ';

        $productsExpected = [
            ['name' => t(
                'A4tech mouse X-710BK, OSCAR Game, 2000DPI, black,',
                [],
                Translator::DATA_FIXTURES_TRANSLATION_DOMAIN,
                $this->firstDomainLocale,
            )],
        ];

        $this->assertProducts($query, 'category', $productsExpected);
    }

    public function testFilterBySliderParameter(): void
    {
        $category = $this->getReference(CategoryDataFixture::CATEGORY_PC, Category::class);
        $parameterSlider = $this->getReference(ParameterDataFixture::PARAM_WARRANTY_IN_YEARS, Parameter::class);

        $query = '
            query {
                category (uuid: "' . $category->getUuid() . '") {
                    products (
                        filter: {
                            parameters: [
                                {
                                    parameter: "' . $parameterSlider->getUuid() . '",
                                    minimalValue: 3
                                    maximalValue: 4
                                }
                            ]
                        }
                    ) {
                        edges {
                            node {
                                name
                            }
                        }
                    },
                }
            }
        ';

        $productsExpected = [
            ['name' => t('22" Sencor SLE 22F46DM4 HELLO KITTY', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Book 55 best programs for burning CDs and DVDs', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Canon EH-22M', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Canon EOS 700E', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Canon MG3550', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('DeLonghi ECAM 44.660 B Eletta Plus', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Genius NetScroll 310 silver', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Genius SlimStar i820', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('Nikon DMC FT5EP', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
            ['name' => t('OKI MC861cdxm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->firstDomainLocale)],
        ];

        $this->assertProducts($query, 'category', $productsExpected);
    }

    public function testFilterByInvalidBrandUuidInLiteralReturnsInvalidArgumentError(): void
    {
        $query = '
            query {
                products (first: 1, filter: { brands: ["not-a-uuid"] }) {
                    totalCount
                }
            }
        ';

        $response = $this->getResponseContentForQuery($query);

        $this->assertInvalidUuidError($response);
    }

    public function testFilterByInvalidBrandUuidInVariableReturnsInvalidArgumentError(): void
    {
        $query = '
            query ($filter: ProductFilter) {
                products (first: 1, filter: $filter) {
                    totalCount
                }
            }
        ';

        $response = $this->getResponseContentForQuery($query, ['filter' => ['brands' => ['not-a-uuid']]]);

        $this->assertInvalidUuidError($response);
    }

    public function testUnknownParameterInFilterIsIgnored(): void
    {
        $query = '
            query ($filter: ProductFilter) {
                products (first: 1, filter: $filter) {
                    totalCount
                }
            }
        ';

        $filterWithUnknownParameter = [
            'parameters' => [
                ['parameter' => '11111111-1111-4111-8111-111111111111', 'values' => []],
            ],
        ];

        $responseWithoutFilter = $this->getResponseContentForQuery($query);
        $responseWithUnknownParameter = $this->getResponseContentForQuery($query, ['filter' => $filterWithUnknownParameter]);

        $this->assertSame(
            $this->getResponseDataForGraphQlType($responseWithoutFilter, 'products'),
            $this->getResponseDataForGraphQlType($responseWithUnknownParameter, 'products'),
        );
    }

    /**
     * @param array<string, mixed> $response
     */
    private function assertInvalidUuidError(array $response): void
    {
        $this->assertUserError($response, 'invalid-argument');
        $this->assertStringContainsString(
            '"not-a-uuid" is not valid UUID',
            $this->getErrorsFromResponse($response)[0]['message'],
        );
    }
}
