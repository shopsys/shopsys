<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Complaint;

use Mcp\Schema\Content\TextContent;
use Mcp\Schema\Result\CallToolResult;
use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontLoginLinkFactory;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpGraphqlExecutor;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInputSchemaFactory;

/**
 * The GraphQL document reads the order to check that the customer can complain about the item before the link is returned
 */
class GetComplaintLinkTool extends AbstractGraphqlStorefrontMcpTool
{
    protected const string ORDER_ITEM_TYPE_PRODUCT = 'product';
    protected const string PRODUCT_TYPE_ELECTRONIC_GIFT_VOUCHER = 'ELECTRONIC_GIFT_VOUCHER';

    public function __construct(
        StorefrontMcpGraphqlExecutor $storefrontMcpGraphqlExecutor,
        StorefrontMcpToolInputSchemaFactory $storefrontMcpToolInputSchemaFactory,
        protected readonly StorefrontLoginLinkFactory $storefrontLoginLinkFactory,
    ) {
        parent::__construct($storefrontMcpGraphqlExecutor, $storefrontMcpToolInputSchemaFactory);
    }

    #[Override]
    public function getName(): string
    {
        return 'get_complaint_link';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns a link to the complaint form of a product of an order of the customer. Agents cannot create complaints, '
            . 'the customer describes the issue and attaches photos in the form. Only product items with remainingComplaintQuantity greater than zero can be complained about.';
    }

    #[Override]
    public function getInputSchema(): array
    {
        return [
            'type' => 'object',
            'properties' => [
                'orderUuid' => [
                    'type' => 'string',
                    'format' => 'uuid',
                    'description' => 'UUID of the order from get_order',
                ],
                'orderItemUuid' => [
                    'type' => 'string',
                    'format' => 'uuid',
                    'description' => 'UUID of the order item from get_order',
                ],
            ],
            'additionalProperties' => false,
            'required' => ['orderUuid', 'orderItemUuid'],
        ];
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetComplaintLinkOrder.graphql';
    }

    #[Override]
    public function execute(array $arguments): CallToolResult
    {
        $orderUuid = (string)$arguments['orderUuid'];
        $orderItemUuid = (string)$arguments['orderItemUuid'];
        $result = $this->storefrontMcpGraphqlExecutor->execute($this->getGraphqlDocument(), ['orderUuid' => $orderUuid]);

        if (array_key_exists('errors', $result)) {
            return $this->createGraphqlErrorResult($result['errors']);
        }

        $order = $result['data']['order'];

        // the complaint form of the storefront does not offer items of orders the customer withdrew from
        if ($order['withdrawalRequest'] !== null) {
            return $this->createErrorResult('The customer withdrew from the contract of this order, its products cannot be complained about.');
        }

        $orderItem = $this->findOrderItem($order['items'], $orderItemUuid);

        if ($orderItem === null) {
            return $this->createErrorResult('The order item does not belong to the order, take the UUIDs of both from the same result of get_order.');
        }

        if ($orderItem['type'] !== static::ORDER_ITEM_TYPE_PRODUCT) {
            return $this->createErrorResult('Only products can be complained about, not the transport, the payment or other items of the order.');
        }

        if (($orderItem['product']['productType'] ?? null) === static::PRODUCT_TYPE_ELECTRONIC_GIFT_VOUCHER) {
            return $this->createErrorResult('An electronic gift voucher cannot be complained about.');
        }

        if ($orderItem['remainingComplaintQuantity'] <= 0) {
            return $this->createErrorResult('The product cannot be complained about anymore, its whole quantity is already in other complaints.');
        }

        return CallToolResult::success([
            new TextContent($this->storefrontLoginLinkFactory->createRedirectingToRoute('front_customer_new_complaint', [
                'orderUuid' => $orderUuid,
                'orderItemUuid' => $orderItemUuid,
            ])),
        ]);
    }

    /**
     * @param array<int, array{uuid: string, type: string, remainingComplaintQuantity: int, product: array{productType: string}|null}> $orderItems
     * @return array{uuid: string, type: string, remainingComplaintQuantity: int, product: array{productType: string}|null}|null
     */
    protected function findOrderItem(array $orderItems, string $orderItemUuid): ?array
    {
        foreach ($orderItems as $orderItem) {
            if ($orderItem['uuid'] === $orderItemUuid) {
                return $orderItem;
            }
        }

        return null;
    }

    protected function createErrorResult(string $message): CallToolResult
    {
        return CallToolResult::error([new TextContent($message)]);
    }
}
