<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\ProductList;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class RemoveFromProductListTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'remove_from_product_list';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Removes a product from the wishlist or from the comparison of the logged-in customer. The result is null when the list became empty.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return false;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/RemoveFromProductList.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'productUuid' => 'UUID of the product, e.g. from get_product_lists',
            'type' => 'The list the product is removed from',
        ];
    }
}
