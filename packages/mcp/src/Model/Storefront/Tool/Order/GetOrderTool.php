<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Order;

use Override;
use Shopsys\McpBundle\Model\Storefront\Tool\AbstractGraphqlStorefrontMcpTool;

class GetOrderTool extends AbstractGraphqlStorefrontMcpTool
{
    #[Override]
    public function getName(): string
    {
        return 'get_order';
    }

    #[Override]
    public function getDescription(): string
    {
        return 'Returns an order of the logged-in customer with its items, transport, payment and tracking. '
            . 'reviewedProductUuids lists the products of the order the customer cannot review anymore because they already have a review.';
    }

    #[Override]
    public function isReadOnly(): bool
    {
        return true;
    }

    #[Override]
    protected function getGraphqlDocumentPath(): string
    {
        return __DIR__ . '/GetOrder.graphql';
    }

    #[Override]
    protected function getVariableDescriptions(): array
    {
        return [
            'orderNumber' => 'Number of the order, e.g. from list_orders',
        ];
    }

    /**
     * The customer can review a product only once, so a product they reviewed elsewhere cannot be reviewed from this order either
     */
    #[Override]
    protected function transformData(array $data): array
    {
        $customerReviewedProductUuids = array_column(
            array_column($data['currentCustomerUserProductReviews']['edges'], 'node'),
            'productUuid',
        );
        unset($data['currentCustomerUserProductReviews']);

        if ($data['order'] === null) {
            return $data;
        }

        $orderProductUuids = array_column(array_column($data['order']['items'], 'product'), 'uuid');

        $data['order']['reviewedProductUuids'] = array_values(array_unique([
            ...$data['order']['reviewedProductUuids'],
            ...array_intersect($orderProductUuids, $customerReviewedProductUuids),
        ]));

        return $data;
    }
}
