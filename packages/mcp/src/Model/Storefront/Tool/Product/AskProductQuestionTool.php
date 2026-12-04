<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Product;

use Override;
use Shopsys\FrameworkBundle\Model\Customer\User\CurrentCustomerUser;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInputSchemaFactory;

class AskProductQuestionTool extends AbstractGraphqlStorefrontMcpTool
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
        return 'ask_product_question';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Sends a question about a product to the e-shop in the name of the logged-in customer. The e-shop answers to the email of the customer.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return false;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/AskProductQuestion.graphql';
    }

    #[Override]
    protected function getFixedVariables(): array
    {
        $customerUser = $this->currentCustomerUser->getCurrentCustomerUser();

        return [
            'customerName' => $customerUser->getFullName(),
            'email' => $customerUser->getEmail(),
        ];
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'productUuid' => 'UUID of the product, e.g. from search_products',
        ];
    }
}
