<?php

declare(strict_types=1);

namespace Tests\App\Functional\Controller\Front;

use App\DataFixtures\Demo\CategoryDataFixture;
use App\DataFixtures\Demo\CustomerUserDataFixture;
use App\DataFixtures\Demo\GiftPlanDataFixture;
use App\DataFixtures\Demo\ProductDataFixture;
use App\DataFixtures\Demo\PromoCodeDataFixture;
use App\Model\Category\Category;
use App\Model\Customer\User\CustomerUser;
use App\Model\Product\Product;
use App\Model\Product\ProductDataFactory;
use App\Model\Product\ProductFacade;
use DateTimeImmutable;
use GraphQL\Language\Parser;
use GraphQL\Validator\DocumentValidator;
use Override;
use PHPUnit\Framework\Attributes\DataProvider;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Router\DomainRouterFactory;
use Shopsys\FrameworkBundle\Component\String\TransformStringHelper;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Order\OrderFacade;
use Shopsys\FrameworkBundle\Model\Order\PromoCode\PromoCode;
use Shopsys\FrameworkBundle\Model\Order\Withdrawal\WithdrawalRequestDataFactory;
use Shopsys\FrameworkBundle\Model\Order\Withdrawal\WithdrawalRequestFacade;
use Shopsys\FrameworkBundle\Model\PhonePrefix\PhoneData;
use Shopsys\FrameworkBundle\Model\Product\GiftPlan\GiftPlan;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnectionFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpUrlProvider;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolProvider;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Tests\App\Test\ApplicationTestCase;
use Tests\FrontendApiBundle\Test\VeverkaRequestRecorder;

class StorefrontMcpToolsTest extends ApplicationTestCase
{
    /**
     * @inject
     */
    protected StorefrontMcpSettingFacade $storefrontMcpSettingFacade;

    /**
     * @inject
     */
    protected StorefrontMcpUrlProvider $storefrontMcpUrlProvider;

    /**
     * @inject
     */
    protected CustomerUserMcpConnectionFacade $customerUserMcpConnectionFacade;

    /**
     * @inject
     */
    protected StorefrontMcpToolProvider $storefrontMcpToolProvider;

    /**
     * @inject
     */
    protected StorefrontMcpGraphqlExecutor $storefrontMcpGraphqlExecutor;

    /**
     * @inject
     */
    protected DomainRouterFactory $domainRouterFactory;

    /**
     * @inject
     */
    protected OrderFacade $orderFacade;

    /**
     * @inject
     */
    protected ProductFacade $productFacade;

    /**
     * @inject
     */
    protected ProductDataFactory $productDataFactory;

    /**
     * @inject
     */
    protected WithdrawalRequestFacade $withdrawalRequestFacade;

    /**
     * @inject
     */
    protected WithdrawalRequestDataFactory $withdrawalRequestDataFactory;

    protected string $accessToken;

    protected ?string $sessionId = null;

    /**
     * @inject
     */
    protected VeverkaRequestRecorder $veverkaRequestRecorder;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->storefrontMcpSettingFacade->setEnabled(true, Domain::FIRST_DOMAIN_ID);
        $customerUser = $this->getReference(CustomerUserDataFixture::CUSTOMER_PREFIX . '1', CustomerUser::class);
        $this->accessToken = $this->customerUserMcpConnectionFacade->createConnection($customerUser, 'test-client', 'Test agent')->accessToken;
    }

    public function testInstructionsTellAgentAboutLimitOfToolCalls(): void
    {
        $response = $this->sendMcpRequest('initialize', [
            'protocolVersion' => '2025-06-18',
            'capabilities' => (object)[],
            'clientInfo' => ['name' => 'test', 'version' => '1'],
        ]);

        $this->assertStringContainsString('Too many tool calls', $response['result']['instructions']);
    }

    public function testInstructionsTellAgentCurrencyOfPrices(): void
    {
        $response = $this->sendMcpRequest('initialize', [
            'protocolVersion' => '2025-06-18',
            'capabilities' => (object)[],
            'clientInfo' => ['name' => 'test', 'version' => '1'],
        ]);

        $currencyCode = $this->currencyFacade->getDomainDefaultCurrencyByDomainId(Domain::FIRST_DOMAIN_ID)->getCode();
        $this->assertStringContainsString(sprintf('prices and price filters are in %s', $currencyCode), $response['result']['instructions']);
    }

    public function testGraphqlDocumentsOfAllToolsAreValidAgainstSchema(): void
    {
        $schema = $this->storefrontMcpGraphqlExecutor->getSchema();

        foreach ($this->storefrontMcpToolProvider->getTools() as $tool) {
            if (!$tool instanceof AbstractGraphqlStorefrontMcpTool) {
                continue;
            }

            $errors = DocumentValidator::validate(
                $schema,
                Parser::parse($tool->getGraphqlDocument()),
                // the query complexity rule needs values of variables
                DocumentValidator::defaultRules(),
            );

            $this->assertSame([], array_map(static fn ($error) => $error->getMessage(), $errors), $tool->getName());
        }
    }

    public function testToolArgumentsAreListedWithoutFixedVariables(): void
    {
        $tools = array_column($this->callMcp('tools/list')['result']['tools'], null, 'name');

        $searchProductsInputSchema = $tools['search_products']['inputSchema'];
        $this->assertSame(['search'], $searchProductsInputSchema['required']);
        $this->assertArrayNotHasKey('userIdentifier', $searchProductsInputSchema['properties']);
        $this->assertSame('Only in stock filter', $searchProductsInputSchema['properties']['filter']['properties']['onlyInStock']['description']);
        $this->assertTrue($tools['search_products']['annotations']['readOnlyHint']);
    }

    public function testSearchProductsReturnsFoundProducts(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);
        $this->veverkaRequestRecorder->reset();

        $result = $this->callTool('search_products', ['search' => $product->getCatnum()]);

        $this->assertFalse($result['isError']);
        $this->assertContains(
            $product->getUuid(),
            array_column(array_column($this->getToolResultContent($result)['productsSearch']['edges'], 'node'), 'uuid'),
        );
        $this->assertSame(
            [$product->getCatnum()],
            array_column(array_merge(...array_column($this->veverkaRequestRecorder->getPayloads(), 'events')), 'query'),
        );
    }

    public function testSearchProductsRejectsFilterByParameters(): void
    {
        $result = $this->callTool('search_products', [
            'search' => 'television',
            'filter' => ['parameters' => [['parameter' => '00000000-0000-4000-8000-000000000000']]],
        ]);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('get_category', $result['content'][0]['text']);
    }

    public function testGetProductReturnsProductDetail(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $result = $this->callTool('get_product', ['uuid' => $product->getUuid()]);

        $this->assertFalse($result['isError']);
        $productDetail = $this->getToolResultContent($result)['product'];
        $this->assertSame($product->getCatnum(), $productDetail['catalogNumber']);
        $product2Uuid = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '2', Product::class)->getUuid();
        $this->assertContains($product2Uuid, array_column($productDetail['accessories'], 'uuid'));
        $this->assertContains($product2Uuid, array_column($productDetail['relatedProducts'], 'uuid'));
    }

    public function testGraphqlErrorIsReturnedAsToolError(): void
    {
        $result = $this->callTool('get_product', ['uuid' => '00000000-0000-4000-8000-000000000000']);

        $this->assertTrue($result['isError']);
        $this->assertNotSame('', $result['content'][0]['text']);
    }

    public function testGetCartReturnsCartOfLoggedInCustomer(): void
    {
        $result = $this->callTool('get_cart', []);

        $this->assertFalse($result['isError']);
        $this->assertArrayHasKey('cart', $this->getToolResultContent($result));
    }

    public function testCartReportsItemThatCanNoLongerBeBought(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);
        $this->callTool('add_to_cart', ['productUuid' => $product->getUuid(), 'quantity' => 1]);
        $productData = $this->productDataFactory->createFromProduct($product);
        $productData->sellingDenied = true;
        $this->productFacade->edit($product->getId(), $productData);
        $this->handleDispatchedRecalculationMessages();

        $modifications = $this->getToolResultContent($this->callTool('get_cart', []))['cart']['modifications'];

        $this->assertSame(
            [$product->getUuid()],
            array_column(array_column($modifications['itemModifications']['noLongerListableCartItems'], 'product'), 'uuid'),
        );
    }

    public function testGiftInCartIsReturnedWithItsGiftPrice(): void
    {
        $giftPlan = $this->getReferenceForDomain(GiftPlanDataFixture::GIFT_PLAN_VALID, Domain::FIRST_DOMAIN_ID, GiftPlan::class);
        $giftProduct = $giftPlan->getGiftProduct();
        $addProductResult = $this->getToolResultContent($this->callTool('add_to_cart', ['productUuid' => array_first($giftPlan->getMainProducts())->getUuid(), 'quantity' => 1]))['AddToCart']['addProductResult'];

        $cart = $this->getToolResultContent($this->callTool('get_cart', []))['cart'];

        $giftItem = array_first(array_filter($cart['items'], static fn (array $item) => $item['type'] === 'productGift'));
        $this->assertSame($giftProduct->getUuid(), $giftItem['product']['uuid']);
        $this->assertNotSame($giftItem['product']['price'], $giftItem['product']['giftPrice']);
        $this->assertSame([$giftProduct->getUuid()], array_column(array_column($addProductResult['cartItem']['relatedItems'], 'product'), 'uuid'));
    }

    public function testCategoryFoundInListOfCategoriesListsItsProducts(): void
    {
        $categoryUuid = $this->getToolResultContent($this->callTool('list_categories', []))['categories'][0]['uuid'];

        $category = $this->getToolResultContent($this->callTool('get_category', ['uuid' => $categoryUuid]))['category'];

        $this->assertSame($categoryUuid, $category['uuid']);
        $this->assertGreaterThan(0, $category['products']['totalCount']);
        $this->assertArrayNotHasKey('productFilterOptions', $category['products']);
    }

    public function testCategoryProductsAreFilteredByParameterValueFromItsFilterOptions(): void
    {
        $categoryUuid = $this->getReference(CategoryDataFixture::CATEGORY_ELECTRONICS, Category::class)->getUuid();
        $products = $this->getToolResultContent($this->callTool('get_category', ['uuid' => $categoryUuid, 'withParameterOptions' => true]))['category']['products'];
        $parameter = array_first(array_filter(
            $products['productFilterOptions']['parameters'],
            static fn (array $parameter) => ($parameter['values'] ?? []) !== [],
        ));

        $filteredProducts = $this->getToolResultContent($this->callTool('get_category', [
            'uuid' => $categoryUuid,
            'parameters' => [['parameter' => $parameter['uuid'], 'values' => [$parameter['values'][0]['uuid']]]],
        ]))['category']['products'];

        $this->assertGreaterThan(0, $filteredProducts['totalCount']);
        $this->assertLessThan($products['totalCount'], $filteredProducts['totalCount']);
    }

    public function testOrderFoundInListOfOrdersIsReturnedWithItems(): void
    {
        $orderNode = $this->getToolResultContent($this->callTool('list_orders', []))['orders']['edges'][0]['node'];

        $order = $this->getToolResultContent($this->callTool('get_order', ['orderNumber' => $orderNode['number']]))['order'];

        $this->assertSame($orderNode['number'], $order['number']);
        $this->assertNotEmpty($order['items']);
        $customerUserLastName = $this->getReference(CustomerUserDataFixture::CUSTOMER_PREFIX . '1', CustomerUser::class)->getLastName();
        $this->assertSame($customerUserLastName, $orderNode['customerUser']['lastName']);
        $this->assertSame($customerUserLastName, $order['customerUser']['lastName']);
        $this->assertArrayHasKey('productReviewsAllowed', $order);
        $this->assertArrayHasKey('reviewedProductUuids', $order);
    }

    public function testShopPolicyIsReadableByItsSlug(): void
    {
        $termsAndConditionsSlug = $this->getToolResultContent($this->callTool('get_shop_policies', []))['settings']['termsAndConditionsArticleUrl'];

        $article = $this->getToolResultContent($this->callTool('get_article', ['urlSlug' => $termsAndConditionsSlug]))['article'];

        $this->assertNotEmpty($article['text']);
    }

    public function testBlogArticleFoundInListOfBlogArticlesIsReadable(): void
    {
        $blogArticleUuid = $this->getToolResultContent($this->callTool('list_blog_articles', []))['blogArticles']['edges'][0]['node']['uuid'];

        $blogArticle = $this->getToolResultContent($this->callTool('get_blog_article', ['uuid' => $blogArticleUuid]))['blogArticle'];

        $this->assertSame($blogArticleUuid, $blogArticle['uuid']);
    }

    /**
     * @param array<string, mixed> $arguments
     */
    #[DataProvider('toolsWithoutRequiredArgumentsProvider')]
    public function testToolWithoutRequiredArgumentsSucceeds(string $toolName, array $arguments): void
    {
        $result = $this->callTool($toolName, $arguments);

        $this->assertFalse($result['isError'], $result['content'][0]['text']);
    }

    /**
     * @return iterable<string, array{string, array<string, mixed>}>
     */
    public static function toolsWithoutRequiredArgumentsProvider(): iterable
    {
        yield 'list_brands' => ['list_brands', []];

        yield 'get_transports_and_payments' => ['get_transports_and_payments', []];

        yield 'list_stores' => ['list_stores', []];

        yield 'search_articles' => ['search_articles', ['search' => 'terms']];

        yield 'get_product_lists' => ['get_product_lists', []];

        yield 'list_complaints' => ['list_complaints', []];
    }

    public function testProductReviewsAreListed(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $result = $this->callTool('list_product_reviews', ['uuid' => $product->getUuid()]);

        $this->assertFalse($result['isError'], $result['content'][0]['text']);
        $this->assertArrayHasKey('reviewsSummary', $this->getToolResultContent($result)['product']);
    }

    public function testReviewsOfUnknownProductTellAgentThatProductIsNotOffered(): void
    {
        $result = $this->callTool('list_product_reviews', ['uuid' => '00000000-0000-4000-8000-000000000000']);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('The product does not exist or is no longer offered.', $result['content'][0]['text']);
    }

    public function testAgentFillsAndChangesCart(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);
        $promoCode = $this->getReferenceForDomain(PromoCodeDataFixture::VALID_PROMO_CODE, Domain::FIRST_DOMAIN_ID, PromoCode::class);

        $addProductResult = $this->getToolResultContent($this->callTool('add_to_cart', ['productUuid' => $product->getUuid(), 'quantity' => 2]))['AddToCart']['addProductResult'];
        $cartWithPromoCode = $this->getToolResultContent($this->callTool('apply_promo_code', ['code' => $promoCode->getCode()]))['ApplyCodeToCart'];
        $emptiedCart = $this->getToolResultContent($this->callTool('remove_from_cart', ['cartItemUuid' => $addProductResult['cartItem']['uuid']]))['RemoveFromCart'];

        $this->assertSame($product->getUuid(), $addProductResult['cartItem']['product']['uuid']);
        $this->assertSame(2, $addProductResult['addedQuantity']);
        $this->assertSame($promoCode->getCode(), $cartWithPromoCode['promoCodes'][0]['code']);
        $this->assertSame([], $emptiedCart['items']);
    }

    public function testRepeatedOrderFillsCart(): void
    {
        $orderUuid = $this->getToolResultContent($this->callTool('list_orders', []))['orders']['edges'][0]['node']['uuid'];

        $cart = $this->getToolResultContent($this->callTool('repeat_order', ['orderUuid' => $orderUuid]))['AddOrderItemsToCart'];

        $this->assertNotEmpty($cart['items']);
    }

    public function testRepeatedOrderReportsProductsThatCannotBeAdded(): void
    {
        $orderUuid = $this->getToolResultContent($this->callTool('list_orders', []))['orders']['edges'][0]['node']['uuid'];
        $orderItem = array_first($this->orderFacade->getByUuid($orderUuid)->getProductItems());
        $product = $orderItem->getProduct();
        $this->assertInstanceOf(Product::class, $product);
        $productData = $this->productDataFactory->createFromProduct($product);
        $productData->sellingDenied = true;
        $this->productFacade->edit($product->getId(), $productData);
        $this->handleDispatchedRecalculationMessages();

        $cart = $this->getToolResultContent($this->callTool('repeat_order', ['orderUuid' => $orderUuid]))['AddOrderItemsToCart'];

        $this->assertSame([$orderItem->getName()], $cart['modifications']['multipleAddedProductModifications']['notAddedProductNames']);
    }

    public function testProductAddedToWishlistIsListed(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '2', Product::class);

        $result = $this->callTool('add_to_product_list', ['productUuid' => $product->getUuid(), 'type' => 'WISHLIST']);
        $productLists = $this->getToolResultContent($this->callTool('get_product_lists', []));

        $this->assertFalse($result['isError'], $result['content'][0]['text']);
        $this->assertContains(
            $product->getUuid(),
            array_column(array_column($productLists['wishlist'][0]['products']['edges'], 'node'), 'uuid'),
        );
    }

    public function testReviewOfPurchasedProductIsVerifiedPurchase(): void
    {
        $purchasedProduct = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '10', Product::class);

        $result = $this->callTool('create_product_review', ['productUuid' => $purchasedProduct->getUuid(), 'rating' => 5, 'text' => 'Great']);

        $this->assertFalse($result['isError'], $result['content'][0]['text']);
        $this->assertTrue($this->getToolResultContent($result)['CreateProductReview']['isVerifiedPurchase']);
    }

    public function testReviewOfUnknownProductTellsAgentThatProductIsNotOffered(): void
    {
        $result = $this->callTool('create_product_review', ['productUuid' => '00000000-0000-4000-8000-000000000000', 'rating' => 5]);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('The product does not exist or is no longer offered.', $result['content'][0]['text']);
    }

    public function testProductQuestionIsSent(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $result = $this->callTool('ask_product_question', ['productUuid' => $product->getUuid(), 'question' => 'Is it waterproof?']);

        $this->assertFalse($result['isError'], $result['content'][0]['text']);
        $this->assertTrue($this->getToolResultContent($result)['ProductQuestion']);
    }

    public function testCheckoutLinkLogsCustomerInAndRedirectsToCart(): void
    {
        $result = $this->callTool('get_checkout_link', []);

        $this->assertSame(
            $this->domainRouterFactory->getRouter(Domain::FIRST_DOMAIN_ID)->generate('front_login', ['r' => $this->getRedirectTargetOfRoute('front_cart')], UrlGeneratorInterface::ABSOLUTE_URL),
            $result['content'][0]['text'],
        );
    }

    public function testComplaintLinkLogsCustomerInAndOpensComplaintFormOfOrderItem(): void
    {
        $order = $this->getOrderOfCustomer(0);
        $productItem = $this->findOrderItemByType($order, 'product');

        $result = $this->callTool('get_complaint_link', ['orderUuid' => $order['uuid'], 'orderItemUuid' => $productItem['uuid']]);

        $this->assertFalse($result['isError'], $result['content'][0]['text']);
        $this->assertSame(
            $this->domainRouterFactory->getRouter(Domain::FIRST_DOMAIN_ID)->generate(
                'front_login',
                ['r' => $this->getRedirectTargetOfRoute('front_customer_new_complaint') . '?orderUuid=' . $order['uuid'] . '&orderItemUuid=' . $productItem['uuid']],
                UrlGeneratorInterface::ABSOLUTE_URL,
            ),
            $result['content'][0]['text'],
        );
    }

    public function testComplaintLinkIsNotReturnedForOrderOfAnotherCustomer(): void
    {
        $result = $this->callTool('get_complaint_link', [
            'orderUuid' => '00000000-0000-4000-8000-000000000000',
            'orderItemUuid' => '00000000-0000-4000-8000-000000000001',
        ]);

        $this->assertTrue($result['isError']);
    }

    public function testComplaintLinkIsNotReturnedForItemOfAnotherOrder(): void
    {
        $order = $this->getOrderOfCustomer(0);
        $itemOfAnotherOrder = $this->findOrderItemByType($this->getOrderOfCustomer(1), 'product');

        $result = $this->callTool('get_complaint_link', ['orderUuid' => $order['uuid'], 'orderItemUuid' => $itemOfAnotherOrder['uuid']]);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('does not belong to the order', $result['content'][0]['text']);
    }

    public function testComplaintLinkIsNotReturnedForOrderWithWithdrawalRequest(): void
    {
        $order = $this->getOrderOfCustomer(0);
        $productItem = $this->findOrderItemByType($order, 'product');
        $withdrawalRequestData = $this->withdrawalRequestDataFactory->create();
        $withdrawalRequestData->firstName = 'Jaromír';
        $withdrawalRequestData->lastName = 'Jágr';
        $withdrawalRequestData->telephone = new PhoneData('CZ', '+420', '755496328');
        $withdrawalRequestData->email = 'no-reply@shopsys.com';
        $withdrawalRequestData->requestedAt = new DateTimeImmutable();
        $withdrawalRequestData->confirmed = true;
        $this->withdrawalRequestFacade->createOnly($this->orderFacade->getByUuid($order['uuid']), $withdrawalRequestData);

        $result = $this->callTool('get_complaint_link', ['orderUuid' => $order['uuid'], 'orderItemUuid' => $productItem['uuid']]);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('withdrew from the contract', $result['content'][0]['text']);
    }

    public function testComplaintLinkIsNotReturnedForTransport(): void
    {
        $order = $this->getOrderOfCustomer(0);
        $transportItem = $this->findOrderItemByType($order, 'transport');

        $result = $this->callTool('get_complaint_link', ['orderUuid' => $order['uuid'], 'orderItemUuid' => $transportItem['uuid']]);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('Only products', $result['content'][0]['text']);
    }

    /**
     * @param array<string, mixed> $arguments
     */
    #[DataProvider('productListingToolsWithInvertedPriceRangeProvider')]
    public function testInvertedPriceRangeIsRejected(string $toolName, array $arguments): void
    {
        $result = $this->callTool($toolName, $arguments);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('minimalPrice', $result['content'][0]['text']);
    }

    /**
     * @return iterable<string, array{string, array<string, mixed>}>
     */
    public static function productListingToolsWithInvertedPriceRangeProvider(): iterable
    {
        yield 'search_products' => ['search_products', ['search' => 'television', 'filter' => ['minimalPrice' => '500', 'maximalPrice' => '100']]];

        yield 'get_category' => ['get_category', ['uuid' => '00000000-0000-4000-8000-000000000000', 'minimalPrice' => '500', 'maximalPrice' => '100']];
    }

    public function testValidationErrorTellsWhichArgumentIsInvalidAndWhy(): void
    {
        $result = $this->callTool('apply_promo_code', ['code' => 'NEEXISTUJE123']);

        $this->assertTrue($result['isError']);
        $this->assertStringStartsWith('input.promoCode: ', $result['content'][0]['text']);
    }

    public function testNegativeQuantityIsRejectedWithReason(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $result = $this->callTool('add_to_cart', ['productUuid' => $product->getUuid(), 'quantity' => -3]);

        $this->assertTrue($result['isError']);
        $this->assertStringStartsWith('input.quantity: ', $result['content'][0]['text']);
    }

    public function testUnavailableProductErrorTellsHowToFindOutTheReason(): void
    {
        $mainVariant = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '69', Product::class);

        $result = $this->callTool('add_to_cart', ['productUuid' => $mainVariant->getUuid(), 'quantity' => 1]);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('isMainVariant', $result['content'][0]['text']);
    }

    public function testProductListOfArticleIsReturnedAsCatalogNumbers(): void
    {
        $forPressArticleSlug = TransformStringHelper::createFriendlyUrlSlug(t('For press', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $this->getFirstDomainLocale()));

        $text = $this->getToolResultContent($this->callTool('get_article', ['urlSlug' => $forPressArticleSlug]))['article']['text'];

        $this->assertStringNotContainsString('gjc-comp', $text);
        $this->assertStringContainsString('9177759, 5964035', $text);
    }

    public function testProductListsOfBlogArticlesAreReturnedAsCatalogNumbers(): void
    {
        $blogArticleEdges = $this->getToolResultContent($this->callTool('list_blog_articles', ['first' => 50]))['blogArticles']['edges'];
        $texts = array_map(
            fn (array $edge): string => (string)$this->getToolResultContent($this->callTool('get_blog_article', ['uuid' => $edge['node']['uuid']]))['blogArticle']['text'],
            $blogArticleEdges,
        );

        $this->assertSame([], array_filter($texts, static fn (string $text): bool => str_contains($text, 'gjc-comp')));
        $this->assertNotSame([], array_filter($texts, static fn (string $text): bool => str_contains($text, 'catalog numbers')));
    }

    public function testStoresAreListedWithTodayOpeningHoursAndStoreDetailWithWholeWeek(): void
    {
        $store = $this->getToolResultContent($this->callTool('list_stores', []))['stores']['edges'][0]['node'];

        $storeDetail = $this->getToolResultContent($this->callTool('get_store', ['uuid' => $store['uuid']]))['store'];

        $this->assertArrayHasKey('todayOpeningHoursRanges', $store['openingHours']);
        $this->assertArrayNotHasKey('openingHoursOfDays', $store['openingHours']);
        $this->assertCount(7, $storeDetail['openingHours']['openingHoursOfDays']);
    }

    public function testAppliedPromoCodeIsRemoved(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);
        $promoCode = $this->getReferenceForDomain(PromoCodeDataFixture::VALID_PROMO_CODE, Domain::FIRST_DOMAIN_ID, PromoCode::class);
        $this->callTool('add_to_cart', ['productUuid' => $product->getUuid(), 'quantity' => 1]);
        $this->callTool('apply_promo_code', ['code' => $promoCode->getCode()]);

        $result = $this->callTool('remove_promo_code', ['code' => $promoCode->getCode()]);

        $this->assertFalse($result['isError'], $result['content'][0]['text']);
        $this->assertSame([], $this->getToolResultContent($result)['RemoveCodeFromCart']['promoCodes']);
    }

    public function testRemovingPromoCodeThatIsNotAppliedIsRejected(): void
    {
        $result = $this->callTool('remove_promo_code', ['code' => 'NOT-APPLIED-CODE']);

        $this->assertTrue($result['isError']);
        $this->assertStringContainsString('is not applied', $result['content'][0]['text']);
    }

    public function testInvalidArgumentsAreReturnedAsToolError(): void
    {
        $result = $this->callTool('get_product', ['uuid' => 'not-a-uuid']);

        $this->assertTrue($result['isError']);
        $this->assertStringStartsWith('Invalid arguments', $result['content'][0]['text']);
    }

    public function testNullArgumentIsTreatedAsNotSet(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $result = $this->callTool('search_products', ['search' => $product->getCatnum(), 'after' => null, 'first' => null]);

        $this->assertFalse($result['isError'], $result['content'][0]['text']);
    }

    public function testUnknownToolIsRejected(): void
    {
        $response = $this->callMcp('tools/call', ['name' => 'unknown_tool', 'arguments' => []]);

        $this->assertSame(-32602, $response['error']['code']);
    }

    /**
     * @param array<string, mixed> $arguments
     * @return array<string, mixed>
     */
    protected function callTool(string $name, array $arguments): array
    {
        $response = $this->callMcp('tools/call', ['name' => $name, 'arguments' => (object)$arguments]);
        $this->assertArrayHasKey('result', $response, json_encode($response, JSON_THROW_ON_ERROR));

        return $response['result'];
    }

    /**
     * @param array<string, mixed> $result
     * @return array<string, mixed>
     */
    protected function getToolResultContent(array $result): array
    {
        return json_decode($result['content'][0]['text'], true, flags: JSON_THROW_ON_ERROR);
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>
     */
    protected function callMcp(string $method, array $params = []): array
    {
        if ($this->sessionId === null) {
            $this->sendMcpRequest('initialize', [
                'protocolVersion' => '2025-06-18',
                'capabilities' => (object)[],
                'clientInfo' => ['name' => 'test', 'version' => '1'],
            ]);
            $this->sessionId = self::$client->getResponse()->headers->get('Mcp-Session-Id');
        }

        return $this->sendMcpRequest($method, $params);
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>
     */
    protected function sendMcpRequest(string $method, array $params): array
    {
        $headers = [
            'HTTP_ACCEPT' => 'application/json, text/event-stream',
            'HTTP_AUTHORIZATION' => 'Bearer ' . $this->accessToken,
        ];

        if ($this->sessionId !== null) {
            $headers['HTTP_MCP_SESSION_ID'] = $this->sessionId;
        }

        self::$client->post($this->storefrontMcpUrlProvider->getResourceUrl($this->domain->getCurrentDomainConfig()), [
            'jsonrpc' => '2.0',
            'id' => 1,
            'method' => $method,
            'params' => (object)$params,
        ], $headers);

        return self::$client->getResponseData();
    }

    /**
     * @return array<string, mixed>
     */
    protected function getOrderOfCustomer(int $index): array
    {
        $orderNumber = $this->getToolResultContent($this->callTool('list_orders', []))['orders']['edges'][$index]['node']['number'];

        return $this->getToolResultContent($this->callTool('get_order', ['orderNumber' => $orderNumber]))['order'];
    }

    /**
     * @param array<string, mixed> $order
     * @return array<string, mixed>
     */
    protected function findOrderItemByType(array $order, string $type): array
    {
        foreach ($order['items'] as $orderItem) {
            if ($orderItem['type'] === $type) {
                return $orderItem;
            }
        }

        $this->fail(sprintf('The order %s has no item of type %s.', $order['number'], $type));
    }

    protected function getRedirectTargetOfRoute(string $routeName): string
    {
        $route = $this->domainRouterFactory->getRouter(Domain::FIRST_DOMAIN_ID)->getRouteCollection()->get($routeName);
        $this->assertNotNull($route);

        return ltrim($route->getPath(), '/');
    }
}
