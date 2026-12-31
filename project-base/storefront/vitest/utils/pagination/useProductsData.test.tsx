import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { cacheExchange } from '@urql/exchange-graphcache';
import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { Kind } from 'graphql';
import { useState } from 'react';
import { hydrateRoot, Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { Client, CombinedError, createRequest, Exchange, gql, Provider, ssrExchange, useQuery } from 'urql';
import { useProductsData } from 'utils/loadMore/useProductsData';
import { beforeEach, expect, test, vi } from 'vitest';
import { delay, filter, fromPromise, map, mergeMap, pipe } from 'wonka';

const params = vi.hoisted(() => ({ sort: 'PRIORITY', loadMore: 0, asPath: '/category' }));

vi.mock('next/router', () => ({ useRouter: () => ({ asPath: params.asPath }) }));
vi.mock('utils/queryParams/useCurrentFilterQuery', () => ({ useCurrentFilterQuery: () => null }));
vi.mock('utils/queryParams/useCurrentLoadMoreQuery', () => ({ useCurrentLoadMoreQuery: () => params.loadMore }));
vi.mock('utils/queryParams/useCurrentPageQuery', () => ({ useCurrentPageQuery: () => 1 }));
vi.mock('utils/queryParams/useCurrentSortQuery', () => ({ useCurrentSortQuery: () => params.sort }));

const productsQuery = gql`
    query Products($urlSlug: String!, $orderingMode: String, $filter: ProductFilter, $endCursor: String, $pageSize: Int!) {
        products(urlSlug: $urlSlug, orderingMode: $orderingMode, filter: $filter, endCursor: $endCursor, pageSize: $pageSize) {
            edges { node { uuid fullName } }
            pageInfo { hasNextPage }
        }
    }
`;
const categoryQuery = gql`
    query Category {
        category { uuid bestsellers { uuid fullName } }
    }
`;
const product = (name: string, uuid = 'product-1') => ({ __typename: 'Product', uuid, fullName: name });
const products = (name: string, hasNextPage = false, uuid?: string) => ({
    products: {
        __typename: 'ProductConnection',
        edges: [{ __typename: 'ProductEdge', node: product(name, uuid) }],
        pageInfo: { __typename: 'PageInfo', hasNextPage },
    },
});
const createCache = () =>
    cacheExchange({
        keys: {
            Category: (data) => data.uuid as string,
            Product: (data) => data.uuid as string,
            ProductConnection: () => null,
            ProductEdge: () => null,
            PageInfo: () => null,
        },
    });

const Products = () => {
    const [, rerender] = useState(0);
    const { products: edges } = useProductsData(productsQuery, 1);
    return (
        <>
            <button
                onClick={() => {
                    params.sort = 'PRICE_ASC';
                    rerender((value) => value + 1);
                }}
            >
                Sort
            </button>
            {edges?.map(
                (edge) =>
                    edge?.node && (
                        <a href={`/product/${edge.node.uuid}`} key={edge.node.uuid}>
                            {edge.node.fullName}
                        </a>
                    ),
            )}
        </>
    );
};

beforeEach(() => {
    params.asPath = '/category';
    params.sort = 'PRIORITY';
    params.loadMore = 0;
});

test('updates a subscribed category after sorting without updating it during the product render', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const requests: string[] = [];
    const network: Exchange = () => (operations) =>
        pipe(
            operations,
            filter((operation) => operation.kind === 'query'),
            map((operation) => {
                if (operation.variables?.orderingMode) {
                    requests.push(operation.variables.orderingMode);
                }
                return {
                    operation,
                    stale: false,
                    hasNext: false,
                    data: operation.query.definitions.some(
                        (definition) =>
                            definition.kind === Kind.OPERATION_DEFINITION && definition.name?.value === 'Category',
                    )
                        ? {
                              category: {
                                  __typename: 'Category',
                                  uuid: 'category-1',
                                  bestsellers: [product('Original')],
                              },
                          }
                        : products(operation.variables?.orderingMode === 'PRICE_ASC' ? 'Updated' : 'Original'),
                };
            }),
        );
    const client = new Client({ url: 'https://example.com/graphql', exchanges: [createCache(), network] });
    const Category = () => {
        const [{ data }] = useQuery({ query: categoryQuery });
        return (
            <>
                <p>{data?.category.bestsellers[0].fullName}</p>
                <Products />
            </>
        );
    };

    render(
        <Provider value={client}>
            <Category />
        </Provider>,
    );
    await screen.findByRole('link', { name: 'Original' });
    fireEvent.click(screen.getByRole('button', { name: 'Sort' }));
    await screen.findByRole('link', { name: 'Updated' });
    await waitFor(() => expect(screen.getByText('Updated', { selector: 'p' })).toBeInTheDocument());
    expect(error.mock.calls.filter(([message]) => String(message).includes('Cannot update a component'))).toEqual([]);
    expect(requests).toEqual(['PRIORITY', 'PRICE_ASC']);
});

test('keeps product links in the first render and hydrates the SSR result without mismatches', async () => {
    const request = createRequest(productsQuery, {
        urlSlug: 'category',
        orderingMode: 'PRIORITY',
        filter: null,
        endCursor: '',
        pageSize: DEFAULT_PAGE_SIZE,
    });
    const initialState = { [request.key]: { data: JSON.stringify(products('Hydrated product')) } };
    const network: Exchange = () => (operations) =>
        pipe(
            operations,
            filter((operation) => operation.kind === 'query'),
            map((operation) => ({ operation, data: undefined, stale: false, hasNext: false })),
        );
    const server = new Client({
        url: 'https://example.com/graphql',
        exchanges: [ssrExchange({ isClient: false, initialState }), network],
    });
    const createBrowserClient = () =>
        new Client({
            url: 'https://example.com/graphql',
            exchanges: [createCache(), ssrExchange({ isClient: true, initialState }), network],
        });

    const serverHtml = renderToString(
        <Provider value={server}>
            <Products />
        </Provider>,
    );
    const browserHtml = renderToString(
        <Provider value={createBrowserClient()}>
            <Products />
        </Provider>,
    );
    expect(serverHtml).toContain('Hydrated product');
    expect(serverHtml).toContain('href="/product/product-1"');
    expect(browserHtml).toBe(serverHtml);

    const container = document.createElement('div');
    container.innerHTML = serverHtml;
    document.body.append(container);
    const recoverableError = vi.fn();
    let root: Root | undefined;
    try {
        await act(async () => {
            root = hydrateRoot(
                container,
                <Provider value={createBrowserClient()}>
                    <Products />
                </Provider>,
                {
                    onRecoverableError: recoverableError,
                },
            );
        });
        expect(container.querySelector('a')).toHaveTextContent('Hydrated product');
        expect(recoverableError).not.toHaveBeenCalled();
    } finally {
        await act(async () => root?.unmount());
        container.remove();
    }
});

test.each(['sort', 'load more'])('recovers from a failed %s and allows subsequent sorting', async (action) => {
    let failLoadMore = true;
    const error = new CombinedError({
        graphQLErrors: [{ message: 'Internal Server Error', extensions: { code: 500 } }],
    });
    const network: Exchange = () => (operations) =>
        pipe(
            operations,
            filter((operation) => operation.kind === 'query'),
            delay(0),
            map((operation) => ({
                operation,
                stale: false,
                hasNext: false,
                ...(operation.variables?.orderingMode === 'PRICE_ASC' ||
                (operation.variables?.endCursor && failLoadMore)
                    ? { error, data: undefined }
                    : {
                          data:
                              operation.variables?.endCursor === getEndCursor(1, 1)
                                  ? products('Second page', false, 'product-2')
                                  : products(operation.variables?.orderingMode, true),
                      }),
            })),
        );
    const client = new Client({ url: 'https://example.com/graphql', exchanges: [createCache(), network] });
    const { result, rerender } = renderHook(() => useProductsData(productsQuery, 50), {
        wrapper: ({ children }) => <Provider value={client}>{children}</Provider>,
    });
    await waitFor(() => expect(result.current.products?.[0]?.node?.fullName).toBe('PRIORITY'));

    if (action === 'sort') {
        params.sort = 'PRICE_ASC';
    } else {
        params.loadMore = 1;
    }
    rerender();
    expect(result.current.areProductsFetching).toBe(action === 'sort');
    expect(result.current.isLoadingMoreProducts).toBe(action === 'load more');
    await waitFor(() => expect(result.current.hasProductsError).toBe(true));
    if (action === 'load more') {
        expect(result.current.products?.[0]?.node?.fullName).toBe('PRIORITY');
        expect(result.current.hasNextPage).toBe(true);
        expect(result.current.isLoadingMoreProducts).toBe(false);

        failLoadMore = false;
        act(() => result.current.retryLoadMore?.());
        expect(result.current.isLoadingMoreProducts).toBe(true);
        await waitFor(() =>
            expect(result.current.products?.map((edge) => edge?.node?.uuid)).toEqual(['product-1', 'product-2']),
        );
        expect(result.current.hasNextPage).toBe(false);
        expect(result.current.retryLoadMore).toBeUndefined();
    } else {
        expect(result.current.products).toBeUndefined();
    }
    expect(result.current.areProductsFetching).toBe(false);
    expect(result.current.isLoadingMoreProducts).toBe(false);

    params.loadMore = 0;
    params.sort = 'PRICE_DESC';
    rerender();
    await waitFor(() => expect(result.current.products?.[0]?.node?.fullName).toBe('PRICE_DESC'));
    expect(result.current.hasProductsError).toBe(false);
});

test('ignores a failed sort that finishes after a newer sort', async () => {
    let finishRequest!: () => void;
    const pending = new Promise<void>((resolve) => {
        finishRequest = resolve;
    });
    const network: Exchange = () => (operations) =>
        pipe(
            operations,
            filter((operation) => operation.kind === 'query'),
            mergeMap((operation) =>
                fromPromise(
                    (operation.variables?.orderingMode === 'PRICE_ASC' ? pending : Promise.resolve()).then(() => ({
                        operation,
                        stale: false,
                        hasNext: false,
                        data: operation.variables?.orderingMode === 'PRICE_ASC' ? undefined : products('Newest'),
                    })),
                ),
            ),
        );
    params.sort = 'PRICE_ASC';
    const client = new Client({ url: 'https://example.com/graphql', exchanges: [network] });
    const { result, rerender } = renderHook(() => useProductsData(productsQuery, 1), {
        wrapper: ({ children }) => <Provider value={client}>{children}</Provider>,
    });
    expect(result.current.areProductsFetching).toBe(true);
    params.sort = 'PRICE_DESC';
    rerender();
    await waitFor(() => expect(result.current.products?.[0]?.node?.fullName).toBe('Newest'));

    await act(async () => finishRequest());
    expect(result.current.products?.[0]?.node?.fullName).toBe('Newest');
    expect(result.current.hasProductsError).toBe(false);
});

test('accepts a pending sort response after a redirect to an SEO category', async () => {
    let finishRequest!: () => void;
    const pending = new Promise<void>((resolve) => {
        finishRequest = resolve;
    });
    const network: Exchange = () => (operations) =>
        pipe(
            operations,
            filter((operation) => operation.kind === 'query'),
            mergeMap((operation) =>
                fromPromise(
                    pending.then(() => ({
                        operation,
                        stale: false,
                        hasNext: false,
                        data: products(operation.variables?.urlSlug),
                    })),
                ),
            ),
        );
    params.sort = 'PRICE_DESC';
    const client = new Client({ url: 'https://example.com/graphql', exchanges: [network] });
    const abortedFetchCallback = vi.fn();
    const { result, rerender } = renderHook(
        (shouldAbortFetchingProducts) =>
            useProductsData(productsQuery, 1, { shouldAbortFetchingProducts, abortedFetchCallback }),
        { initialProps: false, wrapper: ({ children }) => <Provider value={client}>{children}</Provider> },
    );
    expect(result.current.areProductsFetching).toBe(true);
    params.asPath = '/seo-category';
    rerender(true);
    expect(abortedFetchCallback).toHaveBeenCalledOnce();

    await act(async () => finishRequest());
    expect(result.current.products?.[0]?.node?.fullName).toBe('category');
    expect(result.current.areProductsFetching).toBe(false);
});
