<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Category;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\Product\ProductPriceRangeArgumentsValidator;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInputSchemaFactory;

class GetCategoryTool extends AbstractGraphqlStorefrontMcpTool
{
    public function __construct(
        StorefrontMcpGraphqlExecutor $storefrontMcpGraphqlExecutor,
        StorefrontMcpToolInputSchemaFactory $storefrontMcpToolInputSchemaFactory,
        protected readonly ProductPriceRangeArgumentsValidator $productPriceRangeArgumentsValidator,
    ) {
        parent::__construct($storefrontMcpGraphqlExecutor, $storefrontMcpToolInputSchemaFactory);
    }

    #[Override]
    public function getName(): string
    {
        return 'get_category';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns a product category with its subcategories and products. Prices are the prices of the logged-in customer. '
            . 'Products on inquiry (isInquiryType) have no price, so minimalPrice and maximalPrice never exclude them.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetCategory.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            ...$this->getPaginationVariableDescriptions(),
            'uuid' => 'UUID of the category, e.g. from list_categories',
            'brands' => 'UUIDs of brands to filter the products by, e.g. from list_brands',
            'orderingMode' => 'Ordering of the products',
        ];
    }

    #[Override]
    protected function findArgumentsError(array $arguments): ?string
    {
        return $this->productPriceRangeArgumentsValidator->findPriceRangeError($arguments);
    }
}
