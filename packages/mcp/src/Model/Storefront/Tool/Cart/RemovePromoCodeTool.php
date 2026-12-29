<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Cart;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class RemovePromoCodeTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'remove_promo_code';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Removes a discount coupon or a gift voucher code from the cart of the logged-in customer.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return false;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/RemovePromoCode.graphql';
    }

    /**
     * The frontend API removes a code that is not applied silently, an agent is told it has a wrong code
     */
    #[Override]
    protected function findArgumentsError(array $arguments): ?string
    {
        $result = $this->storefrontMcpGraphqlExecutor->execute((string)file_get_contents(__DIR__ . '/RemovePromoCodeAppliedCodes.graphql'), []);

        if (array_key_exists('errors', $result)) {
            return implode("\n", array_column($result['errors'], 'message'));
        }

        $cart = $result['data']['cart'];
        $appliedCodes = $cart === null ? [] : array_column([...$cart['promoCodes'], ...$cart['giftVouchers']], 'code');

        foreach ($appliedCodes as $appliedCode) {
            if (mb_strtolower($appliedCode) === mb_strtolower((string)$arguments['code'])) {
                return null;
            }
        }

        return sprintf('The code "%s" is not applied to the cart, get_cart lists the applied codes.', $arguments['code']);
    }
}
