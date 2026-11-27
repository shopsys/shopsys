<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Product;

use Override;
use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInputSchemaFactory;

class SearchProductsTool extends AbstractGraphqlStorefrontMcpTool
{
    public function __construct(
        StorefrontMcpGraphqlExecutor $storefrontMcpGraphqlExecutor,
        StorefrontMcpToolInputSchemaFactory $storefrontMcpToolInputSchemaFactory,
        protected readonly CurrentCustomerUser $currentCustomerUser,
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
        // search analytics identify the customer the same way as a browser of the customer
        return [
            'userIdentifier' => $this->currentCustomerUser->getCurrentCustomerUser()->getUuid(),
        ];
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            ...$this->getPaginationVariableDescriptions(),
            'search' => 'Searched phrase, e.g. a product name, a brand or a catalog number',
            'orderingMode' => 'Ordering of the found products, the most relevant first when not set',
            'brands' => 'UUIDs of brands to filter the products by, e.g. from list_brands',
        ];
    }

    #[Override]
    protected function findArgumentsError(array $arguments): ?string
    {
        return $this->productPriceRangeArgumentsValidator->findPriceRangeError($arguments);
    }
}
