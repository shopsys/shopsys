<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Cart;

use App\DataFixtures\Demo\CartDataFixture;
use Shopsys\FrameworkBundle\Model\Cart\Cart;
use Shopsys\FrameworkBundle\Model\Cart\CartFacade;
use Symfony\Component\Clock\DatePoint;
use Symfony\Component\Clock\Test\ClockSensitiveTrait;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

class CartLastActivityTest extends GraphQlTestCase
{
    use ClockSensitiveTrait;

    /**
     * @inject
     */
    private CartFacade $cartFacade;

    public function testGetCartMovesLastActivityDateOfCart(): void
    {
        $cart = $this->getDemoCart();
        static::mockTime('+2 days');

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/GetCart.graphql', [
            'cartUuid' => CartDataFixture::CART_UUID,
        ]);
        $this->getResponseDataForGraphQlType($response, 'GetCart');

        $this->em->refresh($cart);
        $this->assertEquals(new DatePoint('today'), $cart->getLastActivityAt());
    }

    public function testQueryReadingCartDoesNotMoveLastActivityDateOfCart(): void
    {
        $cart = $this->getDemoCart();
        $lastActivityAtBeforeQuery = $cart->getLastActivityAt();
        static::mockTime('+2 days');

        $response = $this->getResponseContentForGql(__DIR__ . '/../Transport/graphql/TransportsQuery.graphql', [
            'cartUuid' => CartDataFixture::CART_UUID,
        ]);
        $this->getResponseDataForGraphQlType($response, 'transports');

        $this->em->refresh($cart);
        $this->assertEquals($lastActivityAtBeforeQuery, $cart->getLastActivityAt());
    }

    private function getDemoCart(): Cart
    {
        return $this->cartFacade->findCartByCartIdentifier(CartDataFixture::CART_UUID);
    }
}
