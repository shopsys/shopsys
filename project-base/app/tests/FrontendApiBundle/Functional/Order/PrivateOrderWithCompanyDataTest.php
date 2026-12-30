<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Order;

use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Product\Product;
use Shopsys\FrameworkBundle\Model\PhonePrefix\PhoneData;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

final class PrivateOrderWithCompanyDataTest extends GraphQlTestCase
{
    use OrderTestTrait;

    public function testPrivateOrderDoesNotContainSentCompanyData(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $response = $this->getResponseContentForGql(__DIR__ . '/../_graphql/mutation/AddToCartMutation.graphql', [
            'productUuid' => $product->getUuid(),
            'quantity' => 1,
        ]);

        $cartUuid = $this->getResponseDataForGraphQlType($response, 'AddToCart')['cart']['uuid'];

        $this->addPplTransportToCart($cartUuid);
        $this->addCashOnDeliveryPaymentToCart($cartUuid);

        $response = $this->getResponseContentForGql(__DIR__ . '/../_graphql/mutation/CreateOrderMutation.graphql', [
            'cartUuid' => $cartUuid,
            'firstName' => 'firstName',
            'lastName' => 'lastName',
            'email' => 'user@example.com',
            'telephone' => new PhoneData('CU', '+53', '123456789'),
            'onCompanyBehalf' => false,
            'companyName' => 'Shopsys',
            'companyNumber' => '12345678',
            'companyTaxNumber' => 'CZ12345678',
            'street' => '123 Fake Street',
            'city' => 'Springfield',
            'postcode' => '12345',
            'country' => 'CZ',
            'isDeliveryAddressDifferentFromBilling' => false,
        ]);

        $order = $this->getResponseDataForGraphQlType($response, 'CreateOrder')['order'];

        $this->assertNull($order['companyName']);
        $this->assertNull($order['companyNumber']);
        $this->assertNull($order['companyTaxNumber']);
        $this->assertNull($order['deliveryCompanyName']);
    }
}
