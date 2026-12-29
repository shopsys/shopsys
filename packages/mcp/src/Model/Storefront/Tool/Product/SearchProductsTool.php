<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Product;

use Override;
use Shopsys\McpBundle\Model\Customer\McpConnection\CurrentCustomerUserMcpConnectionProvider;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInputSchemaFactory;

class SearchProductsTool extends AbstractGraphqlStorefrontMcpTool
{
    public function __construct(
        StorefrontMcpGraphqlExecutor $storefrontMcpGraphqlExecutor,
        StorefrontMcpToolInputSchemaFactory $storefrontMcpToolInputSchemaFactory,
        protected readonly CurrentCustomerUserMcpConnectionProvider $currentCustomerUserMcpConnectionProvider,
        protected readonly ProductPriceRangeArgumentsValidator $productPriceRangeArgumentsValidator,
    ) {
        parent::__construct($storefrontMcpGraphqlExecutor, $storefrontMcpToolInputSchemaFactory);
    }

    #[Override]
    public function getName(): string
    {
        return 'search_products';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Searches products of the e-shop by a phrase. Prices are the prices of the logged-in customer. '
            . 'A main variant cannot be added to the cart, call get_product to list its variants. '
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
        return __DIR__ . '/SearchProducts.graphql';
    }

    #[Override]
    protected function getFixedVariables(): array
    {
        // search analytics count each MCP connection as one visitor, like the random identifier of a browser on the storefront
        return [
            'userIdentifier' => $this->currentCustomerUserMcpConnectionProvider->getConnection()->getUuid(),
        ];
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            ...$this->getPaginationVariableDescriptions(),
            'search' => 'Searched phrase, e.g. a product name, a brand or a catalog number',
            'orderingMode' => 'Ordering of the found products, the most relevant first when not set',
            'filter' => 'Filter of the found products, brands are UUIDs of brands, e.g. from list_brands; filtering by parameters is possible only in get_category',
        ];
    }

    #[Override]
    protected function findArgumentsError(array $arguments): ?string
    {
        if (isset($arguments['filter']['parameters'])) {
            return 'search_products cannot filter by parameters, call get_category with withParameterOptions to filter products of a category by parameters.';
        }

        return $this->productPriceRangeArgumentsValidator->findPriceRangeError($arguments['filter'] ?? []);
    }
}
