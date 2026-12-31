import { CartQueryDocument } from 'graphql/requests/cart/queries/CartQuery.generated';
import { useSessionStore } from 'store/useSessionStore';
import {
    type Client,
    // biome-ignore lint/style/noRestrictedImports: Exercise the exchange chain with a controlled network transport.
    createClient,
    createRequest,
    type DocumentInput,
    fetchExchange,
    gql,
    makeOperation,
    type Operation,
    type OperationResult,
} from 'urql';
import { cache } from 'urql/cache/cacheExchange';
import { cartModificationsExchange } from 'urql/cartModificationsExchange';
import { dedupExchange } from 'urql/dedupExchange';
import { beforeEach, describe, expect, test } from 'vitest';
import { getCartModifications, getCartResponse, paymentResponseFixture } from 'vitest/helpers/cartModificationsFixture';
import { makeSubject, pipe, publish, type Source, tap } from 'wonka';

const priceChange = getCartModifications({ transportModifications: { transportPriceChanged: true } });
const createTestClient = (exchanges: Parameters<typeof createClient>[0]['exchanges'], getData: () => object) => {
    const requests: string[] = [];
    const respondToGraphqlRequest = async (_url: RequestInfo | URL, options?: RequestInit) => {
        requests.push(String(options?.body));

        return Response.json({ data: getData() });
    };
    const client = createClient({
        url: 'http://localhost/graphql',
        exchanges,
        preferGetMethod: false,
        fetch: respondToGraphqlRequest,
    });

    return { client, requests };
};

// Drives the exchange alone: the test decides when each forwarded request gets its response
const createExchangeDriver = () => {
    const { source: responses$, next: sendResponse } = makeSubject<OperationResult>();
    const { source: requests$, next: sendRequest } = makeSubject<Operation>();
    const forwardedRequests: Operation[] = [];

    const forward = (forwardedRequests$: Source<Operation>) => {
        pipe(
            forwardedRequests$,
            tap((request) => forwardedRequests.push(request)),
            publish,
        );

        return responses$;
    };

    pipe(
        cartModificationsExchange({ forward, client: {} as Client, dispatchDebug: () => undefined })(requests$),
        publish,
    );

    const request = (operation: Operation) => {
        sendRequest(operation);

        return forwardedRequests[forwardedRequests.length - 1];
    };

    const respond = (forwardedRequest: Operation, responseData: object) =>
        sendResponse({ operation: forwardedRequest, data: responseData, stale: false, hasNext: false });

    return { request, respond };
};

const createOperation = (kind: 'query' | 'mutation', query: DocumentInput, variables: object = {}) =>
    makeOperation(kind, createRequest(query, variables), {
        url: 'http://localhost/graphql',
        requestPolicy: 'network-only',
    });

const createdOrderResponse = { CreateOrder: { orderCreated: true, order: {}, cart: null } };

const getCartQueryResponse = (uuid: string) => ({ cart: getCartResponse(priceChange, { uuid }) });

const getReceivedBatches = () =>
    useSessionStore.getState().cartModificationsBatches.map(({ cartUuid, modifications, hasPayment }) => ({
        cartUuid,
        transportPriceChanged: modifications.transportModifications.transportPriceChanged,
        hasPayment,
    }));

const AnyCartMutation = gql`
    mutation AnyCartMutation {
        anyCartMutation
    }
`;

const SlowCartQuery = gql`
    query SlowCartQuery {
        slowCart
    }
`;

const RepeatOrderMutation = gql`
    mutation RepeatOrderMutation($input: AddOrderItemsToCartInput!) {
        repeatOrder(input: $input)
    }
`;

const CreatedOrderMutation = gql`
    mutation CreatedOrderMutation {
        createdOrder
    }
`;

describe('cartModificationsExchange', () => {
    beforeEach(() => {
        useSessionStore.setState({
            cartModificationsBatches: [],
            unhandledCartModificationsBatches: [],
            isOrderRejectedByCartModifications: false,
        });
    });

    test.each([
        [
            'a root field',
            { ChangeTransportInCart: getCartResponse(priceChange, { payment: paymentResponseFixture }) },
            true,
        ],
        [
            'a field of the root result',
            { CreateOrder: { orderCreated: false, cart: getCartResponse(priceChange) } },
            false,
        ],
    ])('receives modifications of a cart returned as %s', async (_, data, hasPayment) => {
        const { client } = createTestClient([cartModificationsExchange, fetchExchange], () => data);

        await client.mutation(AnyCartMutation, {}).toPromise();

        expect(getReceivedBatches()).toEqual([{ cartUuid: 'cart-1', transportPriceChanged: true, hasPayment }]);
    });

    test('receives modifications of a logged-in customer cart, which has no UUID', async () => {
        const { client } = createTestClient([cartModificationsExchange, fetchExchange], () => ({
            AddToCart: { cart: getCartResponse(priceChange, { uuid: null }) },
        }));

        await client.mutation(AnyCartMutation, {}).toPromise();

        expect(getReceivedBatches()).toEqual([{ cartUuid: null, transportPriceChanged: true, hasPayment: false }]);
    });

    test('ignores a cart response without modifications', async () => {
        const { client } = createTestClient([cartModificationsExchange, fetchExchange], () => ({
            AddToCart: { cart: getCartResponse(getCartModifications()) },
        }));

        await client.mutation(AnyCartMutation, {}).toPromise();

        expect(getReceivedBatches()).toEqual([]);
    });

    test('receives modifications only from network responses, not from cache reads', async () => {
        const { client, requests } = createTestClient(
            [dedupExchange, cache, cartModificationsExchange, fetchExchange],
            () => ({
                __typename: 'Query',
                cart: getCartResponse(priceChange),
            }),
        );
        const queryCart = (requestPolicy: 'cache-first' | 'network-only') =>
            client.query(CartQueryDocument, { cartUuid: 'cart-1' }, { requestPolicy }).toPromise();

        await queryCart('network-only');
        expect(getReceivedBatches()).toHaveLength(1);

        useSessionStore.getState().dismissCartModifications();
        const cachedResult = await queryCart('cache-first');

        expect(cachedResult.data?.cart?.uuid).toBe('cart-1');
        expect(requests).toHaveLength(1);
        expect(getReceivedBatches()).toEqual([]);

        await queryCart('network-only');

        expect(requests).toHaveLength(2);
        expect(getReceivedBatches()).toHaveLength(1);
    });

    test.each([
        ['an anonymous', 'cart-1'],
        ['a logged-in customer', null],
    ])('clears modifications of %s cart once an order is created and ignores its late responses', async (_, uuid) => {
        let releaseSlowCart = (): void => undefined;
        const slowCartReleased = new Promise<void>((resolve) => {
            releaseSlowCart = resolve;
        });
        const respondToGraphqlRequest = async (_url: RequestInfo | URL, options?: RequestInit) => {
            const { operationName } = JSON.parse(String(options?.body));

            if (operationName === 'CreatedOrderMutation') {
                return Response.json({ data: { CreateOrder: { orderCreated: true, order: {}, cart: null } } });
            }

            if (operationName === 'SlowCartQuery') {
                await slowCartReleased;
            }

            return Response.json({ data: { AddToCart: { cart: getCartResponse(priceChange, { uuid }) } } });
        };
        const client = createClient({
            url: 'http://localhost/graphql',
            exchanges: [cartModificationsExchange, fetchExchange],
            preferGetMethod: false,
            fetch: respondToGraphqlRequest,
        });

        await client.mutation(AnyCartMutation, {}).toPromise();
        const slowCartResponse = client.query(SlowCartQuery, {}).toPromise();
        await client.mutation(CreatedOrderMutation, {}).toPromise();

        expect(getReceivedBatches()).toEqual([]);

        releaseSlowCart();
        await slowCartResponse;

        expect(getReceivedBatches()).toEqual([]);

        await client.mutation(AnyCartMutation, {}).toPromise();

        expect(getReceivedBatches()).toEqual([{ cartUuid: uuid, transportPriceChanged: true, hasPayment: false }]);
    });

    test('ignores a late response to a request sent before the order even when the same request was sent again after it', () => {
        const { request, respond } = createExchangeDriver();
        const cartQuery = createOperation('query', SlowCartQuery);

        const cartRequestBeforeOrder = request(cartQuery);
        respond(request(createOperation('mutation', CreatedOrderMutation)), createdOrderResponse);
        const cartRequestAfterOrder = request(cartQuery);

        expect(cartRequestAfterOrder.key).toBe(cartRequestBeforeOrder.key);

        respond(cartRequestAfterOrder, getCartQueryResponse('new-cart'));
        respond(cartRequestBeforeOrder, getCartQueryResponse('ordered-cart'));

        expect(getReceivedBatches()).toEqual([
            { cartUuid: 'new-cart', transportPriceChanged: true, hasPayment: false },
        ]);
    });

    test.each([
        ['without modifications', getCartModifications(), []],
        ['with modifications', priceChange, [{ cartUuid: null, transportPriceChanged: true, hasPayment: false }]],
    ])(
        'replaces modifications of the previous cart when an order is repeated without merging into a new cart %s',
        (_, modifications, expectedBatches) => {
            const { request, respond } = createExchangeDriver();
            respond(request(createOperation('query', SlowCartQuery)), {
                cart: getCartResponse(priceChange, { uuid: null }),
            });

            const repeatOrderRequest = request(
                createOperation('mutation', RepeatOrderMutation, {
                    input: { orderUuid: 'order-1', shouldMerge: false },
                }),
            );
            respond(repeatOrderRequest, { AddOrderItemsToCart: getCartResponse(modifications, { uuid: null }) });

            expect(getReceivedBatches()).toEqual(expectedBatches);
        },
    );

    test('keeps modifications of the current cart when an order is repeated with merging', () => {
        const { request, respond } = createExchangeDriver();
        respond(request(createOperation('query', SlowCartQuery)), getCartQueryResponse('cart-1'));

        const repeatOrderRequest = request(
            createOperation('mutation', RepeatOrderMutation, { input: { orderUuid: 'order-1', shouldMerge: true } }),
        );
        respond(repeatOrderRequest, {
            AddOrderItemsToCart: getCartResponse(getCartModifications(), { uuid: 'cart-1' }),
        });

        expect(getReceivedBatches()).toEqual([{ cartUuid: 'cart-1', transportPriceChanged: true, hasPayment: false }]);
    });

    test('ignores the response to a request sent while the order was being created', () => {
        const { request, respond } = createExchangeDriver();

        const orderRequest = request(createOperation('mutation', CreatedOrderMutation));
        const cartRequestDuringOrder = request(createOperation('query', SlowCartQuery));
        respond(orderRequest, createdOrderResponse);
        respond(cartRequestDuringOrder, getCartQueryResponse('ordered-cart'));

        expect(getReceivedBatches()).toEqual([]);

        respond(request(createOperation('query', SlowCartQuery)), getCartQueryResponse('new-cart'));

        expect(getReceivedBatches()).toEqual([
            { cartUuid: 'new-cart', transportPriceChanged: true, hasPayment: false },
        ]);
    });
});
