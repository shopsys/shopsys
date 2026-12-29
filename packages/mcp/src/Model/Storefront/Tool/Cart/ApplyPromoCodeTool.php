<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Cart;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class ApplyPromoCodeTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'apply_promo_code';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Applies a discount coupon or a gift voucher code to the cart of the logged-in customer.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return false;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/ApplyPromoCode.graphql';
    }
}
