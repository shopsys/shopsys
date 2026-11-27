<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Cart;

use Mcp\Schema\Content\TextContent;
use Mcp\Schema\Result\CallToolResult;
use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class AddToCartTool extends AbstractGraphqlStorefrontMcpTool
{
    protected const string USER_CODE_INVALID_CART_ITEM = 'cart-item-invalid';

    #[Override]
    public function getName(): string
    {
        return 'add_to_cart';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Adds a product to the cart of the logged-in customer. A main variant cannot be added, choose one of its variants from get_product. '
            . 'The cart accepts more pieces than are in stock, notOnStockQuantity is the number of added pieces that are not in stock, tell the customer about them.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return false;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/AddToCart.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'productUuid' => 'UUID of the product, e.g. from search_products',
            'quantity' => 'Quantity to add, or the new quantity of the cart item when isAbsoluteQuantity is true, at least 1, use remove_from_cart to remove the item',
        ];
    }

    /**
     * The frontend API reports a main variant, a product with denied selling and a product on inquiry with the same error
     */
    #[Override]
    protected function createGraphqlErrorResult(array $errors): CallToolResult
    {
        foreach ($errors as $error) {
            if (($error['extensions']['userCode'] ?? null) === static::USER_CODE_INVALID_CART_ITEM) {
                return CallToolResult::error([new TextContent(
                    'The product cannot be added to the cart. Call get_product to find out why: a main variant (isMainVariant) cannot be bought, '
                    . 'choose one of its variants; a product with denied selling (isSellingDenied) cannot be bought at all; '
                    . 'a product on inquiry (isInquiryType) is not sold through the cart, the customer has to ask the e-shop.',
                )]);
            }
        }

        return parent::createGraphqlErrorResult($errors);
    }
}
