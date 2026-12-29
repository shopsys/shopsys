import { act, render } from '@testing-library/react';
import { STORE_LIST_PAGE_SIZE } from 'components/Blocks/StoreList/constants';
import StoresPage from 'pages/stores';
import type { ComponentProps, ReactNode } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const testState = vi.hoisted(() => ({
    connectionProps: {} as { pageSize?: number | null },
    wrapperProps: {} as { onOpenNowFilterChange: (isActive: boolean) => void; isOpenNowFilterActive: boolean },
    storeConnectionError: undefined as Error | undefined,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/serverSide/getServerSidePropsWrapper', () => ({ getServerSidePropsWrapper: () => undefined }));
vi.mock('utils/serverSide/initServerSideProps', () => ({ initServerSideProps: vi.fn() }));
vi.mock('gtm/factories/useGtmStaticPageReadyEvent', () => ({ useGtmStaticPageReadyEvent: () => ({}) }));
vi.mock('gtm/utils/pageReadyEvents/useGtmPageReadyEvent', () => ({ useGtmPageReadyEvent: () => undefined }));

vi.mock('components/Layout/CommonLayout', () => ({
    CommonLayout: ({ children }: { children: ReactNode }) => children,
}));

vi.mock('next/dynamic', () => ({
    default: () => (props: typeof testState.wrapperProps) => {
        testState.wrapperProps = props;

        return null;
    },
}));

vi.mock('components/Blocks/StoreList/usePaginatedStoreConnection', () => ({
    usePaginatedStoreConnection: (props: typeof testState.connectionProps) => {
        testState.connectionProps = props;

        return { storeConnectionError: testState.storeConnectionError };
    },
}));

const renderPage = () => render(<StoresPage {...({} as ComponentProps<typeof StoresPage>)} />);
const switchFilter = (isActive: boolean) => act(() => testState.wrapperProps.onOpenNowFilterChange(isActive));

describe('open now filter of the stores page', () => {
    beforeEach(() => {
        testState.storeConnectionError = undefined;
    });

    test('loads all stores and keeps them after the filter is turned off', () => {
        renderPage();
        expect(testState.connectionProps.pageSize).toBe(STORE_LIST_PAGE_SIZE);

        switchFilter(true);
        expect(testState.wrapperProps.isOpenNowFilterActive).toBe(true);
        expect(testState.connectionProps.pageSize).toBeNull();

        switchFilter(false);
        expect(testState.wrapperProps.isOpenNowFilterActive).toBe(false);
        expect(testState.connectionProps.pageSize).toBeNull();
    });

    test('returns to the first page when all stores could not be loaded', () => {
        const { rerender } = renderPage();
        switchFilter(true);

        testState.storeConnectionError = new Error('Network error');
        rerender(<StoresPage {...({} as ComponentProps<typeof StoresPage>)} />);
        switchFilter(false);

        expect(testState.connectionProps.pageSize).toBe(STORE_LIST_PAGE_SIZE);
    });
});
