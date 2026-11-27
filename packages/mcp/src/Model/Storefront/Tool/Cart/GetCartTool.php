<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Cart;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class GetCartTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'get_cart';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns the cart of the logged-in customer with its items, applied promo codes and total price. '
            . 'The cart is null or has no items when the customer has nothing in it, but a null cart with warnings means the account of the customer is not allowed to use the cart. '
            . 'Items of type productGift are gifts to other products in the cart and cost the giftPrice of their product, not its price. '
            . 'additionalServices of an item are services the customer chose for the product, their price is for one piece of the product and is included in totalItemsPrice. '
            . 'modifications are changes the e-shop made to the cart on its own, e.g. a changed price or an item that can no longer be bought, each of them is reported only once.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetCart.graphql';
    }
}
