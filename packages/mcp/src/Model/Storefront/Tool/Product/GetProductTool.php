<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Product;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class GetProductTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'get_product';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns details of a product including its parameters, availability, rating and variants. '
            . 'Prices are the prices of the logged-in customer.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetProduct.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'uuid' => 'UUID of the product, e.g. from search_products',
        ];
    }
}
