<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Cart;

use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Product\Product;
use Tests\FrontendApiBundle\Test\GraphQlWithLoginTestCase;

class AuthenticatedRetrieveCartTest extends GraphQlWithLoginTestCase
{
    public function testGetCartReturnsNoCartForCustomerWithoutCart(): void
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/GetCart.graphql');

        self::assertArrayNotHasKey('errors', $response);
        self::assertNull($response['data']['GetCart']);
    }

    public function testGetCartWithoutArguments(): void
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . 1, Product::class);

        $this->getResponseContentForGql(__DIR__ . '/../_graphql/mutation/AddToCartMutation.graphql', [
            'productUuid' => $product->getUuid(),
            'quantity' => 2,
        ]);

        $getCartMutation = 'mutation {
            GetCart {
                uuid
                items {
                    product {
                        uuid
                    }
                    quantity
                }
            }
        }';

        $response = $this->getResponseContentForQuery($getCartMutation);
        $data = $this->getResponseDataForGraphQlType($response, 'GetCart');

        self::assertNull($data['uuid']);
        self::assertNotEmpty($data['items']);

        self::assertEquals($product->getUuid(), $data['items'][0]['product']['uuid']);
        self::assertEquals(2, $data['items'][0]['quantity']);
    }
}
