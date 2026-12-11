<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Order;

use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Product\Product;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Order\Item\OrderItemTypeEnum;
use Shopsys\FrameworkBundle\Model\PhonePrefix\PhoneData;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

class FullOrderTest extends GraphQlTestCase
{
    use OrderTestTrait;

    public function testCreateFullOrder(): void
    {
        $firstDomainLocale = $this->getLocaleForFirstDomain();
        $expectedOrderItems = array_map(
            static fn (array $expectedOrderItem): array => $expectedOrderItem + [
                'remainingComplaintQuantity' => $expectedOrderItem['type'] === OrderItemTypeEnum::TYPE_PRODUCT ? $expectedOrderItem['quantity'] : 0,
            ],
            $this->getExpectedOrderItems(),
        );
        $expected = [
            'order' => [
                'status' => t('New [adjective]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $firstDomainLocale),
                'totalPrice' => self::getSerializedOrderTotalPriceByExpectedOrderItems(
                    $expectedOrderItems,
                ),
                'items' => $expectedOrderItems,
                'firstName' => 'firstName',
                'lastName' => 'lastName',
                'email' => 'user@example.com',
                'telephone' => '+53 123456789',
                'telephoneData' => [
                    'countryCode' => 'CU',
                    'prefix' => '+53',
                    'number' => '123456789',
                ],
                'companyName' => 'Airlocks s.r.o.',
                'companyNumber' => '1234',
                'companyTaxNumber' => 'EU4321',
                'street' => '123 Fake Street',
                'city' => 'Springfield',
                'postcode' => '12345',
                'country' => [
                    'code' => 'CZ',
                ],
                'isDeliveryAddressDifferentFromBilling' => true,
                'deliveryFirstName' => 'deliveryFirstName',
                'deliveryLastName' => 'deliveryLastName',
                'deliveryCompanyName' => null,
                'deliveryTelephone' => null,
                'deliveryTelephoneData' => null,
                'deliveryStreet' => 'deliveryStreet',
                'deliveryCity' => 'deliveryCity',
                'deliveryPostcode' => '13453',
                'deliveryCountry' => [
                    'code' => 'SK',
                ],
                'note' => 'Thank You',
                'isPaid' => false,
                'heurekaAgreement' => true,
            ],
        ];

        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $response = $this->getResponseContentForGql(__DIR__ . '/../_graphql/mutation/AddToCartMutation.graphql', [
            'productUuid' => $product->getUuid(),
            'quantity' => 1,
        ]);

        $cartUuid = $response['data']['AddToCart']['cart']['uuid'];

        $this->addCzechPostTransportToCart($cartUuid);
        $this->addCashOnDeliveryPaymentToCart($cartUuid);

        $this->assertSame($expected, $this->createOrderAndGetData($cartUuid));
    }

    private function createOrderAndGetData(string $cartUuid): array
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/CreateFullOrderMutation.graphql', [
            'cartUuid' => $cartUuid,
            'firstName' => 'firstName',
            'lastName' => 'lastName',
            'email' => 'user@example.com',
            'telephone' => new PhoneData('CU', '+53', '123456789'),
            'onCompanyBehalf' => true,
            'companyName' => 'Airlocks s.r.o.',
            'companyNumber' => '1234',
            'companyTaxNumber' => 'EU4321',
            'street' => '123 Fake Street',
            'city' => 'Springfield',
            'postcode' => '12345',
            'country' => 'CZ',
            'note' => 'Thank You',
            'isDeliveryAddressDifferentFromBilling' => true,
            'deliveryFirstName' => 'deliveryFirstName',
            'deliveryLastName' => 'deliveryLastName',
            'deliveryStreet' => 'deliveryStreet',
            'deliveryCity' => 'deliveryCity',
            'deliveryCountry' => 'SK',
            'deliveryPostcode' => '13453',
            'heurekaAgreement' => true,
        ]);

        return $this->getResponseDataForGraphQlType($response, 'CreateOrder');
    }
}
