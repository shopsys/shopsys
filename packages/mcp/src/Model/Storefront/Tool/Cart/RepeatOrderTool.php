<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Cart;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class RepeatOrderTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'repeat_order';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Adds the products of a previous order of the logged-in customer to the cart.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return false;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/RepeatOrder.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'orderUuid' => 'UUID of the order, e.g. from list_orders',
            'shouldMerge' => 'True to add the products to the current cart, false to replace the current cart',
        ];
    }
}
