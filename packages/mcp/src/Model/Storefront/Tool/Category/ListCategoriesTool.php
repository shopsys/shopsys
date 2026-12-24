<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Category;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class ListCategoriesTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'list_categories';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns the tree of product categories of the e-shop. Call get_category to list products of a category.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/ListCategories.graphql';
    }
}
