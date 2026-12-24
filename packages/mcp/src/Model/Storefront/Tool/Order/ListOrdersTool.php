<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Order;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class ListOrdersTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'list_orders';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns orders of the logged-in customer, or of the whole company when the account may view company orders, the newest first. '
            . 'customerUser is who created the order. Call get_order to see the items of an order.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/ListOrders.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            ...$this->getPaginationVariableDescriptions(),
            'search' => 'Searched phrase, e.g. an order number or a product name',
        ];
    }
}
