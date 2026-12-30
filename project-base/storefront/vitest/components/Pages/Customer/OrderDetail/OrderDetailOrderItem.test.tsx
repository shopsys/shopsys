import { render, screen } from '@testing-library/react';
import { OrderDetailOrderItem } from 'components/Pages/Customer/OrderDetail/OrderDetailOrderItem';
import { TypeOrderDetailItemFragment } from 'graphql/requests/orders/fragments/OrderDetailItemFragment.generated';
import { TypeOrderItemTypeEnum } from 'graphql/types';
import { ReactNode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ children, href }: { children: ReactNode; href: string }) => <a href={href}>{children}</a>,
}));

vi.mock('components/Basic/Image/Image', () => ({
    Image: ({ alt }: { alt: string }) => <span aria-label={alt} role="img" />,
}));

const authorization = vi.hoisted(() => ({ canCreateComplaint: false }));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => authorization,
}));

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [
        {
            data: {
                settings: {
                    productReviewsEnabled: true,
                },
            },
        },
    ],
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: { updatePortalContent: () => void }) => unknown) =>
        selector({ updatePortalContent: vi.fn() }),
}));

vi.mock('utils/auth/useIsUserLoggedIn', () => ({
    useIsUserLoggedIn: () => true,
}));

vi.mock('utils/formatting/useFormatPrice', () => ({
    useFormatPrice: () => (price: string) => price,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string) => key,
    }),
}));

const productUuid = 'product-uuid';
const orderItem = {
    __typename: 'OrderItem',
    uuid: 'order-item-uuid',
    name: 'Product',
    catnum: 'CAT-1',
    quantity: 1,
    remainingComplaintQuantity: 1,
    unit: 'pcs',
    type: TypeOrderItemTypeEnum.Product,
    totalPrice: {
        __typename: 'Price',
        priceWithVat: '10',
        priceWithoutVat: '8',
        vatAmount: '2',
    },
    relatedItems: [] as TypeOrderDetailItemFragment['relatedItems'],
    order: {
        withdrawalRequest: null,
    },
    product: {
        uuid: productUuid,
        slug: '/product',
        isVisible: true,
        mainImage: null,
    },
} as TypeOrderDetailItemFragment;

describe('OrderDetailOrderItem', () => {
    afterEach(() => {
        authorization.canCreateComplaint = false;
    });

    test('shows the saved catalogue price and the product total after a 2+1 promotion', () => {
        const price = (amount: string) => ({ ...orderItem.totalPrice, priceWithVat: amount });
        const promotion = {
            ...orderItem,
            uuid: 'promotion',
            type: TypeOrderItemTypeEnum.Promotion,
            totalPrice: price('-100'),
            deliveryDaysExtension: null,
            mainImage: null,
        };

        render(
            <OrderDetailOrderItem
                isOrderFromRegisteredCustomer
                orderItem={{
                    ...orderItem,
                    quantity: 3,
                    totalPriceBeforeDiscount: price('360'),
                    totalPrice: price('300'),
                    relatedItems: [promotion],
                }}
                orderUrlHash="order-url-hash"
                orderUuid="order-uuid"
                productReviewsAllowed
                purchasedGiftVouchers={[]}
                isReviewAvailabilityLoading={false}
                reviewedProductUuids={new Set()}
            />,
        );

        expect(screen.getByText('360').tagName).toBe('DEL');
        expect(screen.getByText('200')).toBeInTheDocument();
    });

    test('keeps a deleted gift visible with its saved price and no checkbox', () => {
        render(
            <OrderDetailOrderItem
                isOrderFromRegisteredCustomer
                orderItem={{
                    ...orderItem,
                    type: TypeOrderItemTypeEnum.ProductGift,
                    product: null,
                    unitPrice: orderItem.totalPrice,
                }}
                orderUrlHash="order-url-hash"
                orderUuid="order-uuid"
                productReviewsAllowed
                purchasedGiftVouchers={[]}
                isReviewAvailabilityLoading={false}
                reviewedProductUuids={new Set()}
            />,
        );

        expect(screen.getByText('Gift with purchase')).toBeInTheDocument();
        expect(screen.getByText('Product')).toBeInTheDocument();
        expect(screen.getByText('1 pcs')).toBeInTheDocument();
        expect(screen.getAllByText('10')).toHaveLength(2);
        expect(screen.getByRole('button', { name: 'Select code: CAT-1' })).toBeInTheDocument();
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
        expect(screen.queryByText('Write a review')).not.toBeInTheDocument();
    });

    test('shows an explanation instead of a review link for an already reviewed product', () => {
        render(
            <OrderDetailOrderItem
                isOrderFromRegisteredCustomer
                orderItem={orderItem}
                orderUrlHash="order-url-hash"
                orderUuid="order-uuid"
                productReviewsAllowed
                purchasedGiftVouchers={[]}
                isReviewAvailabilityLoading={false}
                reviewedProductUuids={new Set([productUuid])}
            />,
        );

        const reviewedStatus = screen.getByText('Already reviewed.');

        expect(reviewedStatus.querySelector('svg')).toBeInTheDocument();
        expect(screen.queryByText('Write a review')).not.toBeInTheDocument();
    });

    test('does not offer a review while the previous reviews are loading', () => {
        render(
            <OrderDetailOrderItem
                isOrderFromRegisteredCustomer
                isReviewAvailabilityLoading
                orderItem={orderItem}
                orderUrlHash="order-url-hash"
                orderUuid="order-uuid"
                productReviewsAllowed
                purchasedGiftVouchers={[]}
                reviewedProductUuids={new Set()}
            />,
        );

        expect(screen.queryByText('Write a review')).not.toBeInTheDocument();
        expect(screen.queryByText('Already reviewed.')).not.toBeInTheDocument();
    });

    test.each([
        ['the product exists', orderItem.product],
        ['the product has been deleted', null],
    ])('keeps the purchased gift voucher available when %s', (_, product) => {
        render(
            <OrderDetailOrderItem
                isOrderFromRegisteredCustomer
                orderItem={{ ...orderItem, product }}
                orderUrlHash="order-url-hash"
                orderUuid="order-uuid"
                productReviewsAllowed
                purchasedGiftVouchers={[
                    { productCatnum: 'CAT-1', pdfUrl: '/purchased-voucher.pdf' },
                    { productCatnum: 'CAT-OTHER', pdfUrl: '/other-voucher.pdf' },
                ]}
                isReviewAvailabilityLoading={false}
                reviewedProductUuids={new Set()}
            />,
        );

        expect(screen.getByRole('link', { name: 'Download gift voucher' })).toHaveAttribute(
            'href',
            '/purchased-voucher.pdf',
        );
        expect(screen.getByRole('button', { name: 'Select code: CAT-1' })).toHaveTextContent('CAT-1');
        expect(screen.queryByRole('link', { name: 'Voucher 2' })).not.toBeInTheDocument();
    });

    test.each([
        ['offers a complaint for an item whose product is no longer available', [], true],
        [
            'does not offer a complaint for a gift voucher whose product is no longer available',
            [{ productCatnum: 'CAT-1', pdfUrl: '/purchased-voucher.pdf' }],
            false,
        ],
    ])('%s', (_, purchasedGiftVouchers, isComplaintOffered) => {
        authorization.canCreateComplaint = true;

        render(
            <OrderDetailOrderItem
                isOrderFromRegisteredCustomer
                orderItem={{ ...orderItem, product: null }}
                orderUrlHash="order-url-hash"
                orderUuid="order-uuid"
                productReviewsAllowed
                purchasedGiftVouchers={purchasedGiftVouchers}
                isReviewAvailabilityLoading={false}
                reviewedProductUuids={new Set()}
            />,
        );

        expect(screen.queryByRole('button', { name: 'Create complaint for product {{ productName }}' }) !== null).toBe(
            isComplaintOffered,
        );
    });
});
