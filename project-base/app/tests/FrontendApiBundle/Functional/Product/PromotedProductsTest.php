<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Product;

use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Product\Product;
use App\Model\Product\ProductDataFactory;
use App\Model\Product\ProductFacade;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\WithEnvironmentVariable;
use Redis;
use Shopsys\FrameworkBundle\Component\HttpFoundation\TransactionalMasterRequestListener;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Product\TopProduct\TopProductFacade;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;
use Symfony\Component\HttpKernel\KernelEvents;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

class PromotedProductsTest extends GraphQlTestCase
{
    /**
     * @inject
     */
    private TopProductFacade $topProductFacade;

    /**
     * @inject snc_redis.storefront_graphql_query
     */
    private Redis $storefrontGraphqlQueryClient;

    /**
     * @inject
     */
    private ProductDataFactory $productDataFactory;

    /**
     * @inject
     */
    private ProductFacade $productFacade;

    /**
     * @return iterable<string, array{string}>
     */
    public static function unavailableStates(): iterable
    {
        yield 'hidden' => ['hidden'];

        yield 'sold out' => ['sold out'];

        yield 'selling denied' => ['selling denied'];
    }

    #[DataProvider('unavailableStates')]
    public function testUnavailableProductFromPreviouslyLoadedHomepage(string $state): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . 1, Product::class);
        $response = $this->getResponseContentForQuery('{ promotedProducts { uuid slug } }');
        $tile = $this->getResponseDataForGraphQlType($response, 'promotedProducts')[0];
        self::assertSame($product->getUuid(), $tile['uuid']);
        $detailQuery = 'query ($slug: String!) { product(urlSlug: $slug) { uuid } }';
        $response = $this->getResponseContentForQuery($detailQuery, ['slug' => $tile['slug']]);
        self::assertSame($tile['uuid'], $this->getResponseDataForGraphQlType($response, 'product')['uuid']);

        $product = $this->productFacade->getById($product->getId());
        $productData = $this->productDataFactory->createFromProduct($product);

        if ($state === 'sold out') {
            $productData->isAllowedNegativeStock = false;

            foreach ($productData->productStockData as $stockData) {
                $stockData->productQuantity = 0;
            }
        } elseif ($state === 'hidden') {
            $productData->domainHidden[$this->domain->getId()] = true;
        } else {
            $productData->domainSellingDenied[$this->domain->getId()] = true;
        }

        $this->productFacade->edit($product->getId(), $productData);
        $this->handleDispatchedRecalculationMessages([$product->getId()]);

        $response = $this->getResponseContentForGql(__DIR__ . '/../_graphql/mutation/AddToCartMutation.graphql', [
            'productUuid' => $tile['uuid'],
            'quantity' => 1,
        ]);
        $this->assertUserError($response, 'cart-item-invalid');

        if ($state !== 'hidden') {
            return;
        }

        $response = $this->getResponseContentForQuery($detailQuery, ['slug' => $tile['slug']]);
        $this->assertUserError($response, 'product-not-found', 404);
    }

    #[WithEnvironmentVariable('MESSENGER_TRANSPORT_DSN', '')]
    public function testCacheVersionChangesAfterRequestTransactionCommitsWithoutMessengerTransport(): void
    {
        $domainId = $this->domain->getId();
        $versionKey = 'promotedProducts:version:' . $domainId;
        $version = (int)$this->storefrontGraphqlQueryClient->get($versionKey);
        $connection = $this->em->getConnection();
        $testTransactionLevel = $connection->getTransactionNestingLevel();

        self::getContainer()->get(TransactionalMasterRequestListener::class)->onKernelRequest(
            new RequestEvent(self::$kernel, $this->createRequest(), HttpKernelInterface::MAIN_REQUEST),
        );
        $this->topProductFacade->saveTopProductsForDomain($domainId, []);
        self::assertSame($testTransactionLevel + 1, $connection->getTransactionNestingLevel());
        self::assertSame($version, (int)$this->storefrontGraphqlQueryClient->get($versionKey));

        // Observe the request commit before the delayed messages are handled.
        $this->eventDispatcher->addListener(KernelEvents::RESPONSE, function () use ($connection, $testTransactionLevel, $versionKey, $version): void {
            self::assertSame($testTransactionLevel, $connection->getTransactionNestingLevel());
            self::assertSame($version, (int)$this->storefrontGraphqlQueryClient->get($versionKey));
        }, -1);
        $this->dispatchFakeKernelResponseEventToTriggerSendMessageToTransport();

        self::assertSame($version + 1, (int)$this->storefrontGraphqlQueryClient->get($versionKey));
    }

    public function testSavedPromotedProductOrderIsVisibleBeforeRecalculation(): void
    {
        $firstProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . 1, Product::class);
        $secondProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . 2, Product::class);
        $query = '{ promotedProducts { uuid } }';
        $response = $this->getResponseContentForQuery($query);
        $uuids = array_column($this->getResponseDataForGraphQlType($response, 'promotedProducts'), 'uuid');
        self::assertSame([$firstProduct->getUuid(), $secondProduct->getUuid()], array_slice($uuids, 0, 2));

        $this->topProductFacade->saveTopProductsForDomain($this->domain->getId(), [$secondProduct, $firstProduct]);

        $response = $this->getResponseContentForQuery($query);
        self::assertSame(
            [$secondProduct->getUuid(), $firstProduct->getUuid()],
            array_column($this->getResponseDataForGraphQlType($response, 'promotedProducts'), 'uuid'),
        );

        $this->topProductFacade->saveTopProductsForDomain($this->domain->getId(), []);
        $response = $this->getResponseContentForQuery($query);
        self::assertSame([], $this->getResponseDataForGraphQlType($response, 'promotedProducts'));
    }

    public function testPromotedProductsWithName(): void
    {
        $firstDomainLocale = $this->getLocaleForFirstDomain();
        $query = '
            query {
                promotedProducts {
                    name
                }
            }
        ';

        $productsExpected = [
            ['name' => t('22" Sencor SLE 22F46DM4 HELLO KITTY', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('32" Philips 32PFL4308', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('Television Philips [M]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('47" LG 47LA790V (FHD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('A4tech mouse X-710BK, OSCAR Game, 2000DPI, black,', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('Apple iPhone 5S 64GB, gold', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('Canon EH-22L camera case', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('Canon EOS 700D', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('Canon MG3550', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('Canon PIXMA MG2450', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('Genius repro SP-M120 black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
            ['name' => t('24" Philips [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale)],
        ];

        $graphQlType = 'promotedProducts';
        $response = $this->getResponseContentForQuery($query);

        $this->assertResponseContainsArrayOfDataForGraphQlType($response, $graphQlType);
        $responseData = $this->getResponseDataForGraphQlType($response, $graphQlType);

        self::assertEquals($productsExpected, $responseData, json_encode($responseData));
    }

    public function testPromotedProductsReturnsSameProductAsProductDetail(): void
    {
        $queryPromotedProducts = '
            query {
                promotedProducts {
                    uuid
                    name
                    shortDescription
                    seo {
                        title
                        metaDescription
                        h1
                        metaRobots
                        canonicalUrl
                    }
                    link
                    unit {
                        name
                    }
                    availability {
                        name
                        status
                    }
                    stockQuantity
                    categories {
                        name
                    }
                    flags {
                        name
                        rgbColor
                    }
                    price {
                        priceWithVat
                        priceWithoutVat
                        vatAmount
                    },
                    brand {
                        name
                    }
                    accessories {
                        name
                    }
                    isSellingDenied
                    description
                    orderingPriority
                    parameters {
                        name
                        group
                        unit {
                            name
                        }
                        values {
                            text
                        }
                    }
                    namePrefix
                    nameSuffix
                    fullName
                    catalogNumber
                    partNumber
                    ean
                    usps
                }
            }
        ';

        $graphQlType = 'promotedProducts';
        $responsePromotedProducts = $this->getResponseContentForQuery($queryPromotedProducts);

        $this->assertResponseContainsArrayOfDataForGraphQlType($responsePromotedProducts, $graphQlType);
        $responseDataPromotedProducts = $this->getResponseDataForGraphQlType($responsePromotedProducts, $graphQlType);

        self::assertArrayHasKey(0, $responseDataPromotedProducts, 'Response does not contain expected data');
        self::assertArrayHasKey('uuid', $responseDataPromotedProducts[0], 'Response does not contain expected data');

        $productUuid = $responseDataPromotedProducts[0]['uuid'];

        $queryProductDetail = '
            query {
                product(uuid: "' . $productUuid . '") {
                    uuid
                    name
                    shortDescription
                    seo {
                        title
                        metaDescription
                        h1
                        metaRobots
                        canonicalUrl
                    }
                    link
                    unit {
                        name
                    }
                    availability {
                        name
                        status
                    }
                    stockQuantity
                    categories {
                        name
                    }
                    flags {
                        name
                        rgbColor
                    }
                    price {
                        priceWithVat
                        priceWithoutVat
                        vatAmount
                    },
                    brand {
                        name
                    }
                    accessories {
                        name
                    }
                    isSellingDenied
                    description
                    orderingPriority
                    parameters {
                        name
                        group
                        unit {
                            name
                        }
                        values {
                            text
                        }
                    }
                    namePrefix
                    nameSuffix
                    fullName
                    catalogNumber
                    partNumber
                    ean
                    usps
                }
            }
        ';

        $graphQlType = 'product';
        $responseProductDetail = $this->getResponseContentForQuery($queryProductDetail);

        $this->assertResponseContainsArrayOfDataForGraphQlType($responseProductDetail, $graphQlType);
        $responseDataProductDetail = $this->getResponseDataForGraphQlType($responseProductDetail, $graphQlType);

        self::assertArrayHasKey(0, $responseDataPromotedProducts, 'Response does not contain expected data');
        self::assertEquals($responseDataPromotedProducts[0], $responseDataProductDetail);
    }
}
