import { fireEvent, render, screen } from '@testing-library/react';
import { ProductAction } from 'components/Blocks/Product/ProductAction';
import { getButtonIconClassName } from 'components/Forms/Button/buttonUtils';
import type { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { TypeAvailabilityStatusEnum, TypeProductTypeEnum } from 'graphql/types';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { beforeEach, describe, expect, test, vi } from 'vitest';

type StubbedButtonProps = {
    buttonSize?: string;
    buttonVariant?: string;
};

let canCreateOrder = true;
let watchedProductUuids: string[] | undefined;

vi.mock('components/providers/CurrentCustomerUserProvider', () => ({
    useCurrentCustomerUserQueryData: () => ({
        currentCustomerUser: watchedProductUuids ? { watchedProductUuids } : null,
    }),
}));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canCreateOrder }),
}));

vi.mock('components/Blocks/Product/AddToCart', () => ({
    AddToCart: ({ buttonSize, buttonVariant }: StubbedButtonProps) => (
        <button data-size={buttonSize} data-testid="add-to-cart" data-variant={buttonVariant} type="button">
            Add to cart
        </button>
    ),
    AddToCartContent: ({ buttonSize, buttonVariant }: StubbedButtonProps) => (
        <button data-size={buttonSize} data-testid="add-to-cart-with-cart" data-variant={buttonVariant} type="button">
            Add to cart
        </button>
    ),
}));

vi.mock('components/Blocks/Product/ProductInquiryButton', () => ({
    ProductInquiryButton: () => (
        <button data-testid="product-inquiry" type="button">
            Ask a question
        </button>
    ),
}));

const { updatePortalContent, storeCurrentFocus } = vi.hoisted(() => ({
    updatePortalContent: vi.fn(),
    storeCurrentFocus: vi.fn(),
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({ updatePortalContent, storeCurrentFocus }),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options?: Record<string, string | number>) =>
            Object.entries(options ?? {}).reduce(
                (translatedKey, [optionKey, optionValue]) =>
                    translatedKey
                        .replaceAll(`{{ ${optionKey} }}`, String(optionValue))
                        .replaceAll(`{{${optionKey}}}`, String(optionValue)),
                key,
            ),
    }),
}));

const inStockProduct = {
    __typename: 'RegularProduct',
    id: 1,
    uuid: 'e2d0a3b0-2f5e-4f0a-9d2b-2f1f0b6c9a11',
    slug: '/product',
    fullName: 'Product',
    mainCategory: { name: 'Main category' },
    stockQuantity: 10,
    isAllowedNegativeStock: false,
    isSellingDenied: false,
    isCurrentlyOutOfStock: false,
    availableStoresCount: null,
    isPersonalPickupOnly: false,
    catalogNumber: 'CAT-1',
    isMainVariant: false,
    isInquiryType: false,
    productType: TypeProductTypeEnum.Basic,
    unit: { __typename: 'Unit', name: 'pcs' },
    flags: [],
    mainImage: null,
    price: {
        __typename: 'ProductPrice',
        priceWithVat: '121.00',
        priceWithoutVat: '100.00',
        vatAmount: '21.00',
        isPriceFrom: false,
        percentageDiscount: null,
        basicPrice: { __typename: 'Price', priceWithVat: '121.00' },
    },
    expectedRestockingDate: null,
    availability: { __typename: 'Availability', name: 'In stock', status: TypeAvailabilityStatusEnum.InStock },
    brand: null,
    categories: [],
    reviewsSummary: null,
} satisfies TypeListedProductFragment;

const createProduct = (overrides: Partial<TypeListedProductFragment>) =>
    ({ ...inStockProduct, ...overrides }) as TypeListedProductFragment;

const renderProductAction = (
    product: TypeListedProductFragment,
    props: Partial<React.ComponentProps<typeof ProductAction>> = {},
) =>
    render(
        <ProductAction
            gtmMessageOrigin={GtmMessageOriginType.other}
            gtmProductListName={GtmProductListNameType.other}
            listIndex={0}
            product={product}
            {...props}
        />,
    );

const outOfStockProduct = createProduct({
    isCurrentlyOutOfStock: true,
    stockQuantity: 0,
    availability: {
        __typename: 'Availability',
        name: 'Out of stock',
        status: TypeAvailabilityStatusEnum.OutOfStock,
    },
});

const expectedRestockProduct = createProduct({
    stockQuantity: 0,
    isAllowedNegativeStock: true,
    availability: {
        __typename: 'Availability',
        name: 'Expected restock',
        status: TypeAvailabilityStatusEnum.ExpectedRestock,
    },
});

const sellingDeniedProduct = createProduct({ isSellingDenied: true });

const getWatchdogButtons = () => screen.queryAllByRole('button', { name: /^Notify me:/ });

describe('ProductAction', () => {
    beforeEach(() => {
        canCreateOrder = true;
        watchedProductUuids = undefined;
    });

    test('opens the variant selector with the listing context without navigating', () => {
        renderProductAction(
            createProduct({
                __typename: 'MainVariant',
                fullName: 'Television Philips [M]',
                isMainVariant: true,
                slug: '/television-philips-m',
            }),
        );

        const button = screen.getByRole('button', {
            name: 'Choose a variant of Television Philips [M]',
        });
        expect(button).toHaveAttribute('aria-haspopup', 'dialog');
        expect(updatePortalContent).not.toHaveBeenCalled();

        fireEvent.click(button);

        expect(storeCurrentFocus).toHaveBeenCalledOnce();
        expect(updatePortalContent).toHaveBeenCalledOnce();
        expect(updatePortalContent.mock.calls[0][0].props).toMatchObject({
            productSlug: '/television-philips-m',
            productUuid: inStockProduct.uuid,
            productName: 'Television Philips [M]',
            gtmMessageOrigin: GtmMessageOriginType.other,
            gtmProductListName: GtmProductListNameType.other,
            listIndex: 0,
        });
    });

    test('offers only add to cart for a product in stock', () => {
        renderProductAction(inStockProduct);

        expect(getWatchdogButtons()).toHaveLength(0);
        expect(screen.getByTestId('add-to-cart')).toHaveAttribute('data-variant', 'primary');
    });

    test('shows an active notification only for the watched product and still opens the form', () => {
        watchedProductUuids = [outOfStockProduct.uuid];
        renderProductAction(outOfStockProduct);

        const button = screen.getByRole('button', { name: `Notification active: ${outOfStockProduct.fullName}` });
        expect(button).toHaveTextContent('Notification active');
        fireEvent.click(button);
        expect(updatePortalContent).toHaveBeenCalled();
    });

    test('keeps the original label when the customer watches a different product', () => {
        watchedProductUuids = ['another-product'];
        renderProductAction(outOfStockProduct);

        expect(getWatchdogButtons()).toHaveLength(1);
    });

    test('offers a single watchdog button and nothing else for a product out of stock', () => {
        renderProductAction(outOfStockProduct);

        expect(getWatchdogButtons()).toHaveLength(1);
        expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
    });

    test('offers only add to cart for a product with an expected restocking date that can still be purchased', () => {
        renderProductAction(expectedRestockProduct);

        expect(getWatchdogButtons()).toHaveLength(0);
        expect(screen.getByTestId('add-to-cart')).toHaveAttribute('data-variant', 'primary');
    });

    test('offers only the message that a selling denied product cannot be purchased', () => {
        renderProductAction(sellingDeniedProduct);

        expect(getWatchdogButtons()).toHaveLength(0);
        expect(screen.getByText('This item can no longer be purchased')).toBeInTheDocument();
        expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
    });

    test('offers only an inquiry button for an inquiry type variant', () => {
        renderProductAction(createProduct({ isInquiryType: true }));

        expect(getWatchdogButtons()).toHaveLength(0);
        expect(screen.getByTestId('product-inquiry')).toBeInTheDocument();
        expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
    });

    test('offers nothing for an inquiry type variant that is out of stock', () => {
        renderProductAction(createProduct({ ...outOfStockProduct, isInquiryType: true }));

        expect(getWatchdogButtons()).toHaveLength(0);
        expect(screen.queryByTestId('product-inquiry')).not.toBeInTheDocument();
        expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
    });

    test('offers only a variant selector for a main variant', () => {
        renderProductAction(createProduct({ isMainVariant: true }));

        expect(getWatchdogButtons()).toHaveLength(0);
        expect(screen.getByRole('button', { name: 'Choose a variant of Product' })).toBeInTheDocument();
        expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
    });

    test('offers only a variant selector for a main variant that could be watched', () => {
        renderProductAction(createProduct({ ...expectedRestockProduct, isMainVariant: true }));

        expect(getWatchdogButtons()).toHaveLength(0);
        expect(screen.getByRole('button', { name: 'Choose a variant of Product' })).toBeInTheDocument();
    });

    test('keeps hidden duplicate card actions outside keyboard navigation', () => {
        renderProductAction(createProduct({ isMainVariant: true }), { skipKeyboardNavigation: true });

        expect(screen.getByRole('button', { name: 'Choose a variant of Product' })).toHaveAttribute('tabindex', '-1');
    });

    test('does not offer variant selection to a customer who cannot create an order', () => {
        canCreateOrder = false;

        renderProductAction(createProduct({ isMainVariant: true }));

        expect(screen.queryByRole('button', { name: 'Choose a variant of Product' })).not.toBeInTheDocument();
    });

    test('offers nothing to a customer who cannot create an order', () => {
        canCreateOrder = false;

        renderProductAction(inStockProduct);

        expect(getWatchdogButtons()).toHaveLength(0);
        expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
    });

    test('offers nothing to a customer who cannot create an order even when the goods could be watched', () => {
        canCreateOrder = false;

        renderProductAction(expectedRestockProduct);

        expect(getWatchdogButtons()).toHaveLength(0);
        expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
    });

    test('offers the watchdog even to a customer who cannot create an order', () => {
        canCreateOrder = false;

        renderProductAction(outOfStockProduct);

        expect(getWatchdogButtons()).toHaveLength(1);
    });

    test('adds to cart against the current cart when one is passed', () => {
        renderProductAction(inStockProduct, {
            currentCart: { cart: null, isCartFetchingOrUnavailable: false },
        });

        expect(screen.getByTestId('add-to-cart-with-cart')).toBeInTheDocument();
        expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
    });

    test('sizes the watchdog button the same as the add to cart button', () => {
        renderProductAction(expectedRestockProduct, {
            buttonSize: 'large',
            isWatchdogButtonShownWithPurchaseAction: true,
        });

        expect(screen.getByTestId('add-to-cart')).toHaveAttribute('data-size', 'large');
        expect(getWatchdogButtons()[0].querySelector('svg')).toHaveClass(getButtonIconClassName('large'));
    });

    describe('with the watchdog button shown next to the purchase action', () => {
        const props = { isWatchdogButtonShownWithPurchaseAction: true };

        test('offers both the watchdog and add to cart for a product that can still be purchased', () => {
            renderProductAction(expectedRestockProduct, props);

            expect(getWatchdogButtons()).toHaveLength(1);
            expect(screen.getByTestId('add-to-cart')).toHaveAttribute('data-variant', 'secondary');
            expect(screen.getAllByRole('button')[0]).toHaveAccessibleName(
                `Notify me: ${expectedRestockProduct.fullName}`,
            );
            expect(screen.getAllByRole('button')[0]).toHaveTextContent(/^Notify me$/);
        });

        test('offers no watchdog button for an inquiry type variant', () => {
            renderProductAction(createProduct({ isInquiryType: true }), props);

            expect(getWatchdogButtons()).toHaveLength(0);
            expect(screen.getByTestId('product-inquiry')).toBeInTheDocument();
        });

        test('offers only the watchdog to a customer who cannot create an order', () => {
            canCreateOrder = false;

            renderProductAction(expectedRestockProduct, props);

            expect(getWatchdogButtons()).toHaveLength(1);
            expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
        });

        test.each([
            TypeAvailabilityStatusEnum.InStock,
            TypeAvailabilityStatusEnum.OutOfStock,
            TypeAvailabilityStatusEnum.ExpectedRestock,
        ])('offers only the discontinued message for a selling denied product with availability %s', (status) => {
            renderProductAction(
                createProduct({
                    isSellingDenied: true,
                    availability: { ...inStockProduct.availability, status },
                }),
                props,
            );

            expect(getWatchdogButtons()).toHaveLength(0);
            expect(screen.getByText('This item can no longer be purchased')).toBeInTheDocument();
            expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
        });

        test('offers a single watchdog button for a product out of stock', () => {
            renderProductAction(outOfStockProduct, props);

            expect(getWatchdogButtons()).toHaveLength(1);
            expect(screen.queryByTestId('add-to-cart')).not.toBeInTheDocument();
        });

        test('offers no watchdog button for a product in stock', () => {
            renderProductAction(inStockProduct, props);

            expect(getWatchdogButtons()).toHaveLength(0);
            expect(screen.getByTestId('add-to-cart')).toHaveAttribute('data-variant', 'primary');
        });
    });
});
