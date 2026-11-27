<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Brand;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class ListBrandsTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'list_brands';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns all brands of the e-shop. Use their UUIDs to filter products in get_category or search_products.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/ListBrands.graphql';
    }
}
