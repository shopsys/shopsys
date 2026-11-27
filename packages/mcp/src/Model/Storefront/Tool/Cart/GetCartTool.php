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
            . 'The cart is null or has no items when the customer has nothing in it. '
            . 'Items of type productGift are gifts to other products in the cart and cost the giftPrice of their product, not its price.';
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
