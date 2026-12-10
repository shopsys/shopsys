import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { ReceiptIcon } from 'components/Basic/Icon/ReceiptIcon';
import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { SkeletonModuleCustomerOrders } from 'components/Blocks/Skeleton/SkeletonModuleCustomerOrders';
import { Button } from 'components/Forms/Button/Button';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { DEFAULT_ORDERS_SIZE } from 'config/constants';
import { TypeListedOrderFragment } from 'graphql/requests/orders/fragments/ListedOrderFragment.generated';
import { useRouter } from 'next/router';
import { useAddOrderItemsToCart } from 'utils/cart/useAddOrderItemsToCart';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { OrderItem } from './OrderItem';
import { clearOrderListFilters } from './OrdersFilter';

type OrdersContentProps = {
    areOrdersFetching: boolean;
    orders: TypeListedOrderFragment[] | undefined;
    filteredTotalCount: number;
    hasNextPage: boolean | undefined;
    hasActiveFilters: boolean;
    hasActiveStatus: boolean;
};

export const OrdersContent: FC<OrdersContentProps> = ({
    areOrdersFetching,
    orders,
    filteredTotalCount,
    hasNextPage,
    hasActiveFilters,
    hasActiveStatus,
}) => {
    const addOrderItemsToEmptyCart = useAddOrderItemsToCart();
    const { t } = useTranslation();
    const router = useRouter();

    if (!areOrdersFetching && orders?.length === 0) {
        const isFiltered = hasActiveFilters || hasActiveStatus;

        return (
            <EmptyState
                icon={ReceiptIcon}
                title={isFiltered ? t('No orders match your filters') : t('You have no orders')}
                description={
                    isFiltered
                        ? t('Try adjusting or clearing your filters to see more orders.')
                        : t('Your order history will appear here after your first purchase.')
                }
            >
                {isFiltered ? (
                    <Button onClick={() => clearOrderListFilters(router)}>{t('Clear filters')}</Button>
                ) : (
                    <LinkButton href="/" skeletonType="homepage">
                        {t('Start shopping')}
                    </LinkButton>
                )}
            </EmptyState>
        );
    }

    return (
        <>
            {areOrdersFetching || orders === undefined ? (
                <SkeletonModuleCustomerOrders />
            ) : (
                <VerticalStack gap="sm">
                    {orders.map((order, index) => (
                        <OrderItem
                            key={order.uuid}
                            addOrderItemsToEmptyCart={addOrderItemsToEmptyCart}
                            listIndex={index}
                            order={order}
                        />
                    ))}
                </VerticalStack>
            )}

            {filteredTotalCount > 0 && (
                <Pagination hasNextPage={hasNextPage} pageSize={DEFAULT_ORDERS_SIZE} totalCount={filteredTotalCount} />
            )}
        </>
    );
};
