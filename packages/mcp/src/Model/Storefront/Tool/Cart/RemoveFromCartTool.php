<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Cart;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class RemoveFromCartTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'remove_from_cart';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Removes an item from the cart of the logged-in customer.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return false;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/RemoveFromCart.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'cartItemUuid' => 'UUID of the cart item from get_cart, not the UUID of the product',
        ];
    }
}
