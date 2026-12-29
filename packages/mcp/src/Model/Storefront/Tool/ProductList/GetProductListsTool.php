<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\ProductList;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class GetProductListsTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'get_product_lists';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns products in the wishlist and in the comparison of the logged-in customer. A list is null when the customer has not created it yet.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetProductLists.graphql';
    }
}
