<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Order;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class GetOrderTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'get_order';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns an order of the logged-in customer with its items, transport, payment and tracking.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetOrder.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'orderNumber' => 'Number of the order, e.g. from list_orders',
        ];
    }
}
