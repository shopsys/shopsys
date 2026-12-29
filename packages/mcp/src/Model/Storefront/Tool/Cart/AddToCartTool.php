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
        return 'Adds a product to the cart of the logged-in customer and returns the cart item with its gifts (relatedItems) and the totals of the cart. '
            . 'A main variant cannot be added, choose one of its variants from get_product. '
            . 'addedQuantity is the quantity of the product in the cart after the call. notOnStockQuantity is how many pieces of the quantity wanted in the cart are not in stock, '
            . 'they are added to the cart, except for products that cannot be sold out of stock, which are added only up to the stock, so addedQuantity is lower than wanted. '
            . 'Tell the customer about the pieces that are not in stock.';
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
