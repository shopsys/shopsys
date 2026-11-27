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
            . 'A main variant cannot be added to the cart, call get_product to list its variants.';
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
            'search' => 'Searched phrase, e.g. a product name, a brand or a catalog number',
            'orderingMode' => 'Ordering of the found products, the most relevant first when not set',
            'first' => 'Number of returned products',
            'after' => 'Value of pageInfo.endCursor of the previous page to get the next page',
        ];
    }
}
