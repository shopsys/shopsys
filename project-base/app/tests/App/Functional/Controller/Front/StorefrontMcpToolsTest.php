<?php

declare(strict_types=1);

namespace Tests\App\Functional\Controller\Front;

use App\DataFixtures\Demo\CustomerUserDataFixture;
use App\DataFixtures\Demo\GiftPlanDataFixture;
use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Customer\User\CustomerUser;
use App\Model\Product\Product;
use GraphQL\Language\Parser;
use GraphQL\Validator\DocumentValidator;
use Override;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Product\GiftPlan\GiftPlan;
use Shopsys\McpBundle\Model\Customer\McpConnection\CustomerUserMcpConnectionFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpUrlProvider;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolProvider;
use Tests\App\Test\ApplicationTestCase;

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

    protected string $accessToken;

    protected ?string $sessionId = null;

    #[Override]
    protected function setUp(): void
    {
        parent::setUp();

        $this->storefrontMcpSettingFacade->setEnabled(true, Domain::FIRST_DOMAIN_ID);
        $customerUser = $this->getReference(CustomerUserDataFixture::CUSTOMER_PREFIX . '1', CustomerUser::class);
        $this->accessToken = $this->customerUserMcpConnectionFacade->createConnection($customerUser, 'test-client', 'Test agent')->accessToken;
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
        $this->assertSame('Only in stock filter', $searchProductsInputSchema['properties']['onlyInStock']['description']);
        $this->assertTrue($tools['search_products']['annotations']['readOnlyHint']);
    }

    public function testSearchProductsReturnsFoundProducts(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $result = $this->callTool('search_products', ['search' => $product->getCatnum()]);

        $this->assertFalse($result['isError']);
        $this->assertContains(
            $product->getUuid(),
            array_column(array_column($this->getToolResultContent($result)['productsSearch']['edges'], 'node'), 'uuid'),
        );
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
        $this->callTool('add_to_cart', ['productUuid' => array_first($giftPlan->getMainProducts())->getUuid(), 'quantity' => 1]);

        $cart = $this->getToolResultContent($this->callTool('get_cart', []))['cart'];

        $giftItem = array_first(array_filter($cart['items'], static fn (array $item) => $item['type'] === 'productGift'));
        $this->assertSame($giftProduct->getUuid(), $giftItem['product']['uuid']);
        $this->assertNotSame($giftItem['product']['price'], $giftItem['product']['giftPrice']);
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
        return $this->callMcp('tools/call', ['name' => $name, 'arguments' => (object)$arguments])['result'];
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
}
