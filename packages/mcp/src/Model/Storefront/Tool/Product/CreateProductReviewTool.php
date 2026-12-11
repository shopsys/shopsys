<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Product;

use Override;
use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInputSchemaFactory;

class CreateProductReviewTool extends AbstractGraphqlStorefrontMcpTool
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
        return 'create_product_review';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Creates a review of a product in the name of the logged-in customer. Write only what the customer said, '
            . 'the review is published after approval. It is marked as a verified purchase when the customer bought the product.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return false;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/CreateProductReview.graphql';
    }

    #[Override]
    protected function getFixedVariables(): array
    {
        $customerUser = $this->currentCustomerUser->getCurrentCustomerUser();

        return [
            'firstName' => $customerUser->getFirstName(),
            'lastName' => $customerUser->getLastName(),
        ];
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'productUuid' => 'UUID of the reviewed product; a variant has to be chosen for a main variant',
        ];
    }
}
