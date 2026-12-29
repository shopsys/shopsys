<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Transport;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class GetTransportsAndPaymentsTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'get_transports_and_payments';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns transport methods of the e-shop with their prices and the payment methods available for each of them. Prices take the cart of the logged-in customer into account. '
            . 'A transport with non-empty productsBlockingSelectionInCart cannot be selected for the current cart, its reason and products say why.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetTransportsAndPayments.graphql';
    }
}
