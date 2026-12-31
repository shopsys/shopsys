import { fireEvent, render, screen } from '@testing-library/react';
import { PickupPlacePopup } from 'components/Blocks/Popup/PickupPlacePopup';
import { type TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import StoresPage from 'pages/stores';
import { type ReactNode } from 'react';
import { Client, cacheExchange, fetchExchange, Provider } from 'urql';
import { type ServerSidePropsType } from 'utils/serverSide/initServerSideProps';
import { describe, expect, test, vi } from 'vitest';
import { defaultTestDomainConfig } from 'vitest/helpers/mockPublicConfig';

const { sessionStoreState, updatePortalContentMock } = vi.hoisted(() => ({
    sessionStoreState: {
        coordinates: null,
        isLocationTurnedOff: false,
        turnOffLocation: () => undefined,
    },
    updatePortalContentMock: vi.fn(),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        lang: 'en',
        t: (key: string) => key,
    }),
}));

vi.mock('store/usePersistStore', () => ({
    usePersistStore: (selector: (state: unknown) => unknown) =>
        selector({
            cartUuid: null,
        }),
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: unknown) => unknown) =>
        selector({
            ...sessionStoreState,
            updatePortalContent: updatePortalContentMock,
        }),
}));

vi.mock('components/Layout/CommonLayout', () => ({
    CommonLayout: ({ children }: { children: ReactNode }) => <main>{children}</main>,
}));

vi.mock('components/Layout/Popup/Popup', () => ({
    Popup: ({ children, title }: { children: ReactNode; title: string }) => (
        <section aria-label={title}>{children}</section>
    ),
}));

vi.mock('components/Blocks/StoreList/StoresWrapper', () => ({
    StoresWrapper: ({ storeConnectionErrorMessage }: { storeConnectionErrorMessage?: string }) => (
        <div data-testid="stores-wrapper">
            {storeConnectionErrorMessage !== undefined && <div role="alert">{storeConnectionErrorMessage}</div>}
        </div>
    ),
}));

vi.mock('next/dynamic', () => ({
    default:
        () =>
        ({
            storeConnectionErrorMessage,
            stores,
            isFetchingStores,
            onLoadMoreStoresCallback,
            onRetryCallback,
        }: {
            storeConnectionErrorMessage?: string;
            isFetchingStores: boolean;
            onLoadMoreStoresCallback: () => void;
            onRetryCallback: () => void;
            stores: TypeListedStoreConnectionFragment | null;
        }) => (
            <div data-testid="stores-wrapper">
                <span aria-busy={isFetchingStores}>{stores?.edges?.map((edge) => edge?.node?.name).join(', ')}</span>
                <button type="button" onClick={onLoadMoreStoresCallback}>
                    Load more
                </button>
                <button type="button" onClick={onRetryCallback}>
                    Try again
                </button>
                {storeConnectionErrorMessage !== undefined && <div role="alert">{storeConnectionErrorMessage}</div>}
            </div>
        ),
}));

vi.mock('gtm/factories/useGtmStaticPageReadyEvent', () => ({
    useGtmStaticPageReadyEvent: () => ({}),
}));

vi.mock('gtm/utils/pageReadyEvents/useGtmPageReadyEvent', () => ({
    useGtmPageReadyEvent: vi.fn(),
}));

vi.mock('utils/cart/useCurrentCart', () => ({
    useCurrentCart: () => ({
        pickupPlace: null,
    }),
}));

const storeConnectionErrorMessage = 'Stores could not be loaded.';
const storesPageProps: ServerSidePropsType = {
    urqlState: {},
    isMaintenance: false,
    isForbidden: false,
    customerUserRoles: [],
    domainConfig: defaultTestDomainConfig,
    cookiesStore: {
        lastVisitedProductsCatnums: null,
        productListViewMode: 'grid',
        userIdentifier: 'test-user-identifier',
        isUserSnapEnabled: false,
    },
};

const createClientWithResponse = (getResponse: (operation: string) => object) =>
    new Client({
        url: 'https://example.com/graphql',
        exchanges: [cacheExchange, fetchExchange],
        preferGetMethod: false,
        fetch: async (_url, init) => Response.json(await getResponse(JSON.parse(String(init?.body)).operationName)),
    });

const queryError = () => ({ errors: [{ message: 'Store connection failed' }] });

describe('store connections', () => {
    test('shows an error state when the stores query fails', async () => {
        const respond = vi.fn(queryError);
        render(
            <Provider value={createClientWithResponse(respond)}>
                <StoresPage {...storesPageProps} />
            </Provider>,
        );

        expect(await screen.findByRole('alert')).toHaveTextContent(storeConnectionErrorMessage);
        expect(respond).toHaveBeenCalledWith('StoresQuery');
        expect(screen.getByTestId('stores-wrapper')).toBeInTheDocument();
    });

    test('loads the stores again on request after an error', async () => {
        const respond = vi.fn<() => object>(queryError);
        render(
            <Provider value={createClientWithResponse(respond)}>
                <StoresPage {...storesPageProps} />
            </Provider>,
        );
        await screen.findByRole('alert');

        respond.mockReturnValue({
            data: {
                stores: {
                    __typename: 'StoreConnection',
                    edges: [{ node: { __typename: 'Store', name: 'Ostrava' } }],
                    pageInfo: { hasNextPage: false, endCursor: null },
                    searchCoordinates: null,
                },
            },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

        expect(await screen.findByText('Ostrava')).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        expect(respond).toHaveBeenCalledTimes(2);
    });

    test('shows an error state when the transport stores query fails', async () => {
        const respond = vi.fn(queryError);
        render(
            <Provider value={createClientWithResponse(respond)}>
                <PickupPlacePopup
                    lastOrderPickupPlace={null}
                    transportUuid="transport-uuid"
                    onChangePickupPlaceCallback={vi.fn()}
                />
            </Provider>,
        );

        expect(await screen.findByRole('alert')).toHaveTextContent(storeConnectionErrorMessage);
        expect(respond).toHaveBeenCalledWith('TransportStoresQuery');
        expect(screen.getByTestId('stores-wrapper')).toBeInTheDocument();
    });

    test('waits for the refreshed store order before loading more stores on a return visit without coordinates', async () => {
        let names: string[] | Promise<string[]> = ['Prague', 'Ostrava'];
        const client = createClientWithResponse(async () => ({
            data: {
                stores: {
                    __typename: 'StoreConnection',
                    edges: (await names).map((name) => ({ node: { __typename: 'Store', name } })),
                    pageInfo: { hasNextPage: true, endCursor: 'cursor' },
                    searchCoordinates: null,
                },
            },
        }));
        const page = (
            <Provider value={client}>
                <StoresPage {...storesPageProps} />
            </Provider>
        );

        const firstVisit = render(page);
        expect(await screen.findByText('Prague, Ostrava')).toBeInTheDocument();
        firstVisit.unmount();

        const query = vi.spyOn(client, 'query');
        const refresh = Promise.withResolvers<string[]>();
        names = refresh.promise;
        render(page);
        expect(screen.getByText('Prague, Ostrava')).toHaveAttribute('aria-busy', 'true');

        const loadMore = screen.getByRole('button', { name: 'Load more' });
        fireEvent.click(loadMore);
        expect(query).not.toHaveBeenCalled();

        refresh.resolve(['Ostrava', 'Prague']);
        expect(await screen.findByText('Ostrava, Prague')).toHaveAttribute('aria-busy', 'false');

        names = ['Brno'];
        fireEvent.click(loadMore);
        expect(query).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({ after: 'cursor' }),
            expect.anything(),
        );
        expect(await screen.findByText('Ostrava, Prague, Brno')).toBeInTheDocument();
    });
});
