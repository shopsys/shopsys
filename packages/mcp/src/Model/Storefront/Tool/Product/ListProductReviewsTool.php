<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Product;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class ListProductReviewsTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'list_product_reviews';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns approved reviews of a product and its average rating, the newest first.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/ListProductReviews.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            ...$this->getPaginationVariableDescriptions(),
            'uuid' => 'UUID of the product, e.g. from search_products',
        ];
    }

    #[Override]
    protected function getUserCodeExplanations(): array
    {
        return [
            ...parent::getUserCodeExplanations(),
            'product-not-found' => 'The product does not exist or is no longer offered.',
        ];
    }
}
