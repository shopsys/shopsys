<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\ProductList;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class AddToProductListTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'add_to_product_list';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Adds a product to the wishlist or to the comparison of the logged-in customer.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return false;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/AddToProductList.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'productUuid' => 'UUID of the product, e.g. from search_products',
            'type' => 'The list the product is added to',
        ];
    }
}
