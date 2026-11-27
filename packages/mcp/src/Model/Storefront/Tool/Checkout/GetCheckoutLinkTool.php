<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Checkout;

use Mcp\Schema\Content\TextContent;
use Mcp\Schema\Result\CallToolResult;
use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontLoginLinkFactory;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInterface;
use stdClass;

class GetCheckoutLinkTool implements StorefrontMcpToolInterface
{
    public function __construct(
        protected readonly StorefrontLoginLinkFactory $storefrontLoginLinkFactory,
    ) {
    }

    #[Override]
    public function getName(): string
    {
        return 'get_checkout_link';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns a link to the cart of the customer in the e-shop. Agents cannot create orders or pay, '
            . 'give this link to the customer to finish the order. The customer logs in if needed and is redirected to the cart.';
    }

    #[Override]
    public function getInputSchema(): array
    {
        return [
            'type' => 'object',
            'properties' => new stdClass(),
            'additionalProperties' => false,
        ];
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    public function execute(array $arguments): CallToolResult
    {
        return CallToolResult::success([
            new TextContent($this->storefrontLoginLinkFactory->createRedirectingToRoute('front_cart')),
        ]);
    }
}
