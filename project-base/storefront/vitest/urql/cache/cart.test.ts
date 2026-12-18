import { getOperationAST, parse } from 'graphql';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import {
    ChangePaymentInCartMutationDocument,
    TypeChangePaymentInCartMutation,
    TypeChangePaymentInCartMutationVariables,
} from 'graphql/requests/cart/mutations/ChangePaymentInCartMutation.generated';
import {
    ChangeTransportInCartMutationDocument,
    TypeChangeTransportInCartMutation,
    TypeChangeTransportInCartMutationVariables,
} from 'graphql/requests/cart/mutations/ChangeTransportInCartMutation.generated';
import {
    RemoveFromCartMutationDocument,
    TypeRemoveFromCartMutation,
    TypeRemoveFromCartMutationVariables,
} from 'graphql/requests/cart/mutations/RemoveFromCartMutation.generated';
import { useSessionStore } from 'store/useSessionStore';
// biome-ignore lint/style/noRestrictedImports: Exercise production Graphcache with a controlled network transport.
import { createClient, fetchExchange } from 'urql';
import { cache } from 'urql/cache/cacheExchange';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

const price = { __typename: 'Price', priceWithVat: '100', priceWithoutVat: '80', vatAmount: '20' };

const createCart = (overrides: Record<string, unknown> = {}) =>
    ({
        __typename: 'Cart',
        uuid: 'guest-cart',
        items: [],
        removedProductGifts: [],
        totalPrice: price,
        totalItemsPrice: price,
        totalItemsPriceBeforeDiscount: price,
        totalProductPriceAdjustmentsDiscount: price,
        totalDiscountPrice: price,
        modifications: null,
        remainingAmountForFreeTransport: null,
        transport: null,
        payment: null,
        promoCodes: [],
        giftVouchers: [],
        remainingAmountToPay: '100',
        remainingItemsAmountToPay: '100',
        isNothingLeftToPay: false,
        giftVouchersExceedPayableAmount: false,
        selectedPickupPlaceIdentifier: null,
        paymentGoPayBankSwift: null,
        roundingPrice: null,
        ...overrides,
    }) as unknown as TypeCartFragment;

type ResponseDataByOperation = Record<string, Promise<unknown> | unknown>;

const createClientRespondingWith = (responseDataByOperation: ResponseDataByOperation) =>
    createClient({
        url: 'http://localhost/graphql',
        exchanges: [cache, fetchExchange],
        preferGetMethod: false,
        fetch: async (_url, options) => {
            const request = JSON.parse(String(options?.body));
            const operation = getOperationAST(parse(request.query))!.name!.value;

            if (!(operation in responseDataByOperation)) {
                throw new Error(`Unexpected operation: ${operation}`);
            }

            return Response.json({ data: await responseDataByOperation[operation] });
        },
    });

const initialSessionState = useSessionStore.getState();

describe('cart in the session store', () => {
    beforeEach(() => {
        useSessionStore.setState(initialSessionState, true);
    });

    afterEach(() => {
        useSessionStore.setState(initialSessionState, true);
    });

    test('replaces the loaded cart with the result of a cart mutation', async () => {
        useSessionStore.getState().setCart(createCart({ remainingAmountToPay: '100' }), 'guest-cart');
        const client = createClientRespondingWith({
            RemoveFromCartMutation: { RemoveFromCart: createCart({ remainingAmountToPay: '0' }) },
        });

        await client
            .mutation<TypeRemoveFromCartMutation, TypeRemoveFromCartMutationVariables>(RemoveFromCartMutationDocument, {
                input: { cartUuid: 'guest-cart', cartItemUuid: 'cart-item' },
            })
            .toPromise();

        expect(useSessionStore.getState().cart?.remainingAmountToPay).toBe('0');
    });

    test('shows the whole cart with the selected pickup place before the server confirms the transport change', async () => {
        useSessionStore.getState().setCart(createCart(), 'guest-cart');
        let confirmTransportChange: (data: unknown) => void = () => undefined;
        const client = createClientRespondingWith({
            ChangeTransportInCartMutation: new Promise((resolve) => {
                confirmTransportChange = resolve;
            }),
        });

        const transportChange = client
            .mutation<TypeChangeTransportInCartMutation, TypeChangeTransportInCartMutationVariables>(
                ChangeTransportInCartMutationDocument,
                { input: { cartUuid: 'guest-cart', transportUuid: null, pickupPlaceIdentifier: 'pickup-place' } },
            )
            .toPromise();

        expect(useSessionStore.getState().cart).toEqual(createCart({ selectedPickupPlaceIdentifier: 'pickup-place' }));

        confirmTransportChange({
            ChangeTransportInCart: createCart({ selectedPickupPlaceIdentifier: 'pickup-place' }),
        });
        await transportChange;
    });

    test('shows the whole cart without the deselected payment before the server confirms the payment change', async () => {
        const cartWithPayment = createCart({
            payment: { __typename: 'Payment', uuid: 'payment' },
            paymentGoPayBankSwift: 'bank-swift',
        });
        useSessionStore.getState().setCart(cartWithPayment, 'guest-cart');
        let confirmPaymentChange: (data: unknown) => void = () => undefined;
        const client = createClientRespondingWith({
            ChangePaymentInCartMutation: new Promise((resolve) => {
                confirmPaymentChange = resolve;
            }),
        });

        const paymentChange = client
            .mutation<TypeChangePaymentInCartMutation, TypeChangePaymentInCartMutationVariables>(
                ChangePaymentInCartMutationDocument,
                { input: { cartUuid: 'guest-cart', paymentUuid: null, paymentGoPayBankSwift: null } },
            )
            .toPromise();

        expect(useSessionStore.getState().cart).toEqual(createCart());

        confirmPaymentChange({ ChangePaymentInCart: createCart() });
        await paymentChange;
    });

    test('keeps the cart loaded for the requested cart UUID when the transport of a logged-in customer changes', async () => {
        useSessionStore.getState().setCart(createCart(), null);
        const client = createClientRespondingWith({
            ChangeTransportInCartMutation: { ChangeTransportInCart: createCart() },
        });

        await client
            .mutation<TypeChangeTransportInCartMutation, TypeChangeTransportInCartMutationVariables>(
                ChangeTransportInCartMutationDocument,
                { input: { cartUuid: null, transportUuid: null, pickupPlaceIdentifier: null } },
            )
            .toPromise();

        expect(useSessionStore.getState().cartLookupUuid).toBeNull();
    });

    test('keeps the cart loaded for the requested cart UUID when the payment of a logged-in customer changes', async () => {
        useSessionStore.getState().setCart(createCart(), null);
        const client = createClientRespondingWith({
            ChangePaymentInCartMutation: { ChangePaymentInCart: createCart() },
        });

        await client
            .mutation<TypeChangePaymentInCartMutation, TypeChangePaymentInCartMutationVariables>(
                ChangePaymentInCartMutationDocument,
                { input: { cartUuid: null, paymentUuid: null, paymentGoPayBankSwift: null } },
            )
            .toPromise();

        expect(useSessionStore.getState().cartLookupUuid).toBeNull();
    });
});
