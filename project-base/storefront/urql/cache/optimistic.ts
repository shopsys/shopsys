import { OptimisticMutationConfig } from '@urql/exchange-graphcache';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import {
    TypeChangePaymentInCartMutation,
    TypeChangePaymentInCartMutationVariables,
} from 'graphql/requests/cart/mutations/ChangePaymentInCartMutation.generated';
import {
    TypeChangeTransportInCartMutation,
    TypeChangeTransportInCartMutationVariables,
} from 'graphql/requests/cart/mutations/ChangeTransportInCartMutation.generated';
import { TypeTransportWithAvailablePaymentsAndStoresFragment } from 'graphql/requests/transports/fragments/TransportWithAvailablePaymentsAndStoresFragment.generated';
import {
    TransportsQueryDocument,
    TypeTransportsQuery,
    TypeTransportsQueryVariables,
} from 'graphql/requests/transports/queries/TransportsQuery.generated';
import { TypeChangePaymentInCartInput, TypeChangeTransportInCartInput } from 'graphql/types';
import { useSessionStore } from 'store/useSessionStore';

export const optimisticUpdates: OptimisticMutationConfig = {
    ChangeTransportInCart: ({ input }: TypeChangeTransportInCartMutationVariables, cache) => {
        const cart = useSessionStore.getState().cart;

        const transportsQueryResult = cache.readQuery<TypeTransportsQuery, TypeTransportsQueryVariables>({
            query: TransportsQueryDocument,
            variables: {
                cartUuid: input.cartUuid ?? null,
            },
        });

        if (!cart) {
            return null;
        }

        return getOptimisticChangeTransportInCartResult(cart, transportsQueryResult, input);
    },
    ChangePaymentInCart: ({ input }: TypeChangePaymentInCartMutationVariables) => {
        const cart = useSessionStore.getState().cart;

        if (!cart) {
            return null;
        }

        return getOptimisticChangePaymentInCartResult(cart, input);
    },
    RemoveProductList: () => {
        return {
            __typename: 'ProductList',
            productList: null,
        };
    },
};

const getOptimisticChangeTransportInCartResult = (
    cart: TypeCartFragment,
    transportsQueryResult: TypeTransportsQuery | null,
    input: TypeChangeTransportInCartInput,
) =>
    ({
        ...cart,
        selectedPickupPlaceIdentifier: input.pickupPlaceIdentifier ?? null,
        transport:
            transportsQueryResult?.transports.find((transport) => transport.uuid === input.transportUuid) ?? null,
    }) as TypeChangeTransportInCartMutation['ChangeTransportInCart'];

const getOptimisticChangePaymentInCartResult = (cart: TypeCartFragment, input: TypeChangePaymentInCartInput) => {
    const optimisticPayment = getPaymentFromTransport(cart.transport, input.paymentUuid ?? null);

    return {
        ...cart,
        payment: optimisticPayment,
        paymentGoPayBankSwift: optimisticPayment === null ? null : cart.paymentGoPayBankSwift,
    } as TypeChangePaymentInCartMutation['ChangePaymentInCart'];
};

const getPaymentFromTransport = (
    transport: TypeTransportWithAvailablePaymentsAndStoresFragment | null | undefined,
    paymentUuid: string | null,
) => {
    if (!transport || paymentUuid === null) {
        return null;
    }

    return transport.payments.find((payment) => payment.uuid === paymentUuid) ?? null;
};
