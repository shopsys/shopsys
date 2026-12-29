import { act, renderHook } from '@testing-library/react';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { TypeCartItemFragment } from 'graphql/requests/cart/fragments/CartItemFragment.generated';
import { TypeAvailabilityStatusEnum, TypeCartItemTypeEnum } from 'graphql/types';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { ADD_PRODUCTS_TO_CART_MAX_ITEMS, useAddProductsToCart } from 'utils/cart/useAddProductsToCart';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
    mutate: vi.fn(),
    pushEvent: vi.fn(),
    showSuccessMessage: vi.fn(),
    updateCartUuid: vi.fn(),
    updatePortalContent: vi.fn(),
    cartUuid: null as string | null,
    cart: null as TypeCartFragment | null,
}));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canSeePrices: true }),
}));
vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ currencyCode: 'EUR', domainId: 1, url: 'https://example.com' }),
}));
vi.mock('graphql/requests/cart/mutations/AddProductsToCartMutation.generated', () => ({
    useAddProductsToCartMutation: () => [{ fetching: false }, mocks.mutate],
}));
vi.mock('next/dynamic', () => ({ default: () => () => null }));
vi.mock('store/usePersistStore', () => ({
    usePersistStore: (selector: (state: typeof mocks) => unknown) => selector(mocks),
}));
vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: typeof mocks) => unknown) => selector(mocks),
}));
vi.mock('utils/auth/useIsUserLoggedIn', () => ({ useIsUserLoggedIn: () => false }));
vi.mock('utils/cart/useCurrentCart', () => ({ useCurrentCart: () => ({ cart: mocks.cart }) }));
vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: () => ['/abandoned-cart'],
}));
vi.mock('utils/toasts/showSuccessMessage', () => ({ showSuccessMessage: mocks.showSuccessMessage }));
vi.mock('utils/useBroadcastChannel', () => ({ dispatchBroadcastChannel: vi.fn() }));
vi.mock('gtm/utils/gtmSafePushEvent', () => ({ gtmSafePushEvent: mocks.pushEvent }));

const createItem = (uuid: string, quantity: number): TypeCartItemFragment =>
    ({
        uuid,
        quantity,
        type: TypeCartItemTypeEnum.Product,
        additionalServices: [],
        product: {
            __typename: 'RegularProduct',
            id: 1,
            catalogNumber: 'SKU-1',
            fullName: 'Product',
            slug: '/product',
            flags: [],
            availability: { status: TypeAvailabilityStatusEnum.InStock },
            price: { priceWithoutVat: '100', priceWithVat: '121', vatAmount: '21' },
        },
    }) as unknown as TypeCartItemFragment;

const createCart = (items: TypeCartItemFragment[], notAddedProductNames: string[] = []): TypeCartFragment =>
    ({
        uuid: 'cart',
        items,
        promoCodes: [],
        totalItemsPrice: { priceWithoutVat: '100', priceWithVat: '121' },
        modifications: { multipleAddedProductModifications: { notAddedProductNames } },
    }) as unknown as TypeCartFragment;

const addProductsToCart = async (productUuids: string[]) => {
    const { result } = renderHook(() => useAddProductsToCart(GtmProductListNameType.wishlist));

    await act(async () => {
        await result.current.addProductsToCart(productUuids);
    });

    await act(async () => {
        await vi.dynamicImportSettled();
    });
};

describe('useAddProductsToCart', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.mutate.mockReset();
        mocks.cartUuid = null;
        mocks.cart = null;
    });

    test('adds one piece of each product to the current cart and confirms it', async () => {
        mocks.cartUuid = 'cart';
        mocks.mutate.mockResolvedValue({ data: { AddProductsToCart: createCart([createItem('item', 2)]) } });

        await addProductsToCart(['first', 'second']);

        expect(mocks.mutate).toHaveBeenCalledExactlyOnceWith({
            input: {
                cartUuid: 'cart',
                items: [
                    { productUuid: 'first', quantity: 1 },
                    { productUuid: 'second', quantity: 1 },
                ],
            },
        });
        expect(mocks.updateCartUuid).toHaveBeenCalledWith('cart');
        expect(mocks.showSuccessMessage).toHaveBeenCalledOnce();
        expect(mocks.updatePortalContent).not.toHaveBeenCalled();
        expect(mocks.pushEvent).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({
                event: 'ec.add_to_cart',
                ecommerce: expect.objectContaining({ listName: GtmProductListNameType.wishlist }),
            }),
        );
    });

    test('splits a long list into calls the API accepts and keeps adding to the cart created by the first one', async () => {
        const productUuids = Array.from(
            { length: ADD_PRODUCTS_TO_CART_MAX_ITEMS + 1 },
            (_, index) => `product-${index}`,
        );
        mocks.mutate
            .mockResolvedValueOnce({ data: { AddProductsToCart: createCart([], ['First']) } })
            .mockResolvedValueOnce({ data: { AddProductsToCart: createCart([], ['Second']) } });

        await addProductsToCart(productUuids);

        expect(mocks.mutate).toHaveBeenCalledTimes(2);
        expect(mocks.mutate.mock.calls[0][0].input.cartUuid).toBeNull();
        expect(mocks.mutate.mock.calls[0][0].input.items).toHaveLength(ADD_PRODUCTS_TO_CART_MAX_ITEMS);
        expect(mocks.mutate.mock.calls[1][0].input).toEqual({
            cartUuid: 'cart',
            items: [{ productUuid: `product-${ADD_PRODUCTS_TO_CART_MAX_ITEMS}`, quantity: 1 }],
        });
        expect(mocks.updatePortalContent.mock.calls[0][0].props.notAddedProductNames).toEqual(['First', 'Second']);
        expect(mocks.showSuccessMessage).not.toHaveBeenCalled();
    });

    test('reports only the products added by this click to GTM', async () => {
        mocks.cart = createCart([createItem('item', 2)]);
        mocks.mutate.mockResolvedValue({ data: { AddProductsToCart: createCart([createItem('item', 3)]) } });

        await addProductsToCart(['product']);

        expect(mocks.pushEvent).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({
                ecommerce: expect.objectContaining({ products: [expect.objectContaining({ quantity: 1 })] }),
            }),
        );
    });

    test('does not confirm adding when a later call fails', async () => {
        const productUuids = Array.from(
            { length: ADD_PRODUCTS_TO_CART_MAX_ITEMS + 1 },
            (_, index) => `product-${index}`,
        );
        mocks.mutate
            .mockResolvedValueOnce({ data: { AddProductsToCart: createCart([createItem('item', 1)]) } })
            .mockResolvedValueOnce({ error: new Error('failed') });

        await addProductsToCart(productUuids);

        expect(mocks.updateCartUuid).toHaveBeenCalledWith('cart');
        expect(mocks.showSuccessMessage).not.toHaveBeenCalled();
        expect(mocks.updatePortalContent).not.toHaveBeenCalled();
    });

    test('stays busy for the whole click and ignores another click meanwhile', async () => {
        let resolveMutation: (value: unknown) => void = () => undefined;
        mocks.mutate.mockReturnValue(
            new Promise((resolve) => {
                resolveMutation = resolve;
            }),
        );
        const { result } = renderHook(() => useAddProductsToCart(GtmProductListNameType.wishlist));
        let firstClick: Promise<void> = Promise.resolve();

        act(() => {
            firstClick = result.current.addProductsToCart(['first']);
        });

        expect(result.current.isAddingProductsToCart).toBe(true);

        await act(async () => {
            await result.current.addProductsToCart(['second']);
        });

        expect(mocks.mutate).toHaveBeenCalledOnce();

        await act(async () => {
            resolveMutation({ data: { AddProductsToCart: createCart([]) } });
            await firstClick;
        });

        expect(result.current.isAddingProductsToCart).toBe(false);
    });

    test('changes nothing when the first call fails', async () => {
        mocks.mutate.mockResolvedValue({ error: new Error('failed') });

        await addProductsToCart(['product']);

        expect(mocks.updateCartUuid).not.toHaveBeenCalled();
        expect(mocks.pushEvent).not.toHaveBeenCalled();
        expect(mocks.showSuccessMessage).not.toHaveBeenCalled();
    });
});
