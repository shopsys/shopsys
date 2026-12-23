import { act, fireEvent, render, screen } from '@testing-library/react';
import { RouteAccessibilityManager } from 'components/Layout/RouteAccessibilityManager';
import { RouteAnnouncer, RouteTitle } from 'components/Layout/RouteAnnouncer';
import { useSessionStore } from 'store/useSessionStore';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { defaultTestDomainConfig } from 'vitest/helpers/mockPublicConfig';

type EventCallback = (...args: any[]) => void;

const createRouterEvents = () => {
    const listeners = new Map<string, Set<EventCallback>>();

    return {
        on: (event: string, cb: EventCallback) => {
            if (!listeners.has(event)) {
                listeners.set(event, new Set());
            }
            listeners.get(event)?.add(cb);
        },
        off: (event: string, cb: EventCallback) => {
            listeners.get(event)?.delete(cb);
        },
        emit: (event: string, ...payload: any[]) => {
            listeners.get(event)?.forEach((cb) => cb(...payload));
        },
        clearAll: () => listeners.clear(),
    };
};

const routerEvents = createRouterEvents();
const router = { events: routerEvents, asPath: '', query: {} as { urlHash?: string } };

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => defaultTestDomainConfig,
}));

vi.mock('config/routes', () => ({
    routes: { '/order-detail/:urlHash': { 1: '/detail-objednavky/:urlHash' } },
}));

vi.mock('next/router', () => ({
    useRouter: () => router,
}));

vi.mock('next-translate/useTranslation', () => ({
    __esModule: true,
    default: () => ({
        t: (key: string, params?: { pageTitle: string }) => {
            if (key === 'Page loading') {
                return 'Page loading';
            }

            if (params?.pageTitle) {
                return `You are on ${params.pageTitle} page`;
            }

            return key;
        },
    }),
}));

const page = (title: string, isReady = true) => (
    <RouteAccessibilityManager>
        <RouteAnnouncer />
        <RouteTitle isReady={isReady} title={title} />
        <input aria-label="Search" type="search" />
        <nav id="skip-navigation" tabIndex={-1}>
            <a href="/next">Next page</a>
        </nav>
    </RouteAccessibilityManager>
);

const navigate = (event: string, shallow = false) => act(() => routerEvents.emit(event, '/next', { shallow }));

describe('RouteAnnouncer', () => {
    afterEach(() => vi.useRealTimers());

    beforeEach(() => {
        router.asPath = '/electronics';
        router.query = {};
        routerEvents.clearAll();
        document.title = 'Electronics';
        useSessionStore.setState({ hadClientSideNavigation: false, isPageLoading: false, shouldFocusPageTitle: false });
    });

    test('announces the server-rendered title on another page even with an order hash in the query', () => {
        router.asPath = '/electronics?urlHash=abc123';
        router.query = { urlHash: 'abc123' };
        render(page('Electronics'));
        expect(screen.getByRole('status')).toHaveTextContent('You are on Electronics page');
    });

    test('focuses the numbered order title after a full document load without announcing it twice', () => {
        router.asPath = '/detail-objednavky/abc123?source=email';
        router.query = { urlHash: 'abc123' };
        document.title = 'Order number';
        const { rerender } = render(page('Order number', false));
        expect(screen.getByText('Order number', { exact: true })).not.toHaveFocus();

        rerender(page('Order number 1234'));
        expect(screen.getByText('Order number 1234')).toHaveFocus();
        expect(screen.getByRole('status')).toBeEmptyDOMElement();

        const nextLink = screen.getByRole('link');
        nextLink.focus();
        rerender(page('Order number 1234 | Demo eshop'));
        expect(nextLink).toHaveFocus();
    });

    test('preserves the fragment target on a full load of the order detail', () => {
        router.asPath = '/detail-objednavky/abc123?source=email';
        router.query = { urlHash: 'abc123' };
        document.title = 'Order number 1234';
        const originalUrl = window.location.href;
        window.history.replaceState(null, '', '#skip-navigation');
        try {
            const { rerender } = render(page('Order number', false));
            expect(screen.getByRole('status')).toHaveTextContent('You are on Order number 1234 page');
            const target = screen.getByRole('navigation');
            target.focus();

            rerender(page('Order number 1234'));
            expect(target).toHaveFocus();
        } finally {
            window.history.replaceState(null, '', originalUrl);
        }
    });

    test('waits for the destination category data before focusing its title', () => {
        const { rerender } = render(page('Electronics'));
        navigate('routeChangeStart');
        expect(screen.getByRole('status')).toHaveTextContent('Page loading');
        expect(document.title).toBe('Electronics');

        rerender(page('Electronics', false));
        navigate('routeChangeComplete');
        expect(screen.getByText('Electronics')).not.toHaveFocus();
        expect(screen.getByRole('status')).toBeEmptyDOMElement();

        rerender(page('Cameras'));
        expect(screen.getByText('Cameras')).toHaveFocus();
    });

    test('focuses the ready order title on completion', () => {
        vi.useFakeTimers();
        const { rerender } = render(page('Thank you'));
        navigate('routeChangeStart');
        rerender(page('Order 1234'));
        navigate('routeChangeComplete');
        act(() => vi.runOnlyPendingTimers());
        expect(screen.getByText('Order 1234')).toHaveFocus();
    });

    test('announces a changed title after shallow pagination without moving focus', () => {
        const { rerender } = render(page('Electronics'));
        const link = screen.getByRole('link');
        link.focus();

        navigate('routeChangeStart', true);
        navigate('routeChangeComplete', true);
        expect(screen.getByRole('status')).toBeEmptyDOMElement();
        rerender(page('Electronics', false));
        rerender(page('Electronics page 2 from 5'));

        expect(screen.getByRole('status')).toHaveTextContent('Electronics page 2 from 5');
        expect(link).toHaveFocus();
    });

    test.each(['before', 'after'])('preserves search focus acquired %s route completion', (timing) => {
        const { rerender } = render(page('Electronics'));
        const search = screen.getByRole('searchbox');
        navigate('routeChangeStart');
        rerender(page('Electronics', false));
        if (timing === 'before') {
            act(() => search.focus());
        }
        navigate('routeChangeComplete');
        if (timing === 'after') {
            act(() => search.focus());
        }
        rerender(page('Cameras'));
        expect(search).toHaveFocus();
    });

    test('keeps focus when the user continues typing in an already focused search box', () => {
        const { rerender } = render(page('Electronics'));
        const search = screen.getByRole('searchbox');
        search.focus();
        navigate('routeChangeStart');
        rerender(page('Electronics', false));
        navigate('routeChangeComplete');

        fireEvent.keyDown(search, { key: 'a' });
        rerender(page('Cameras'));
        expect(search).toHaveFocus();
    });

    test('preserves focus for shallow and cancelled navigation', () => {
        render(page('Cameras'));
        const navigation = screen.getByRole('link');
        navigation.focus();
        navigate('routeChangeStart', true);
        navigate('routeChangeComplete', true);
        expect(navigation).toHaveFocus();

        navigate('routeChangeStart');
        act(() => routerEvents.emit('routeChangeError', new Error('cancelled'), '/next', { shallow: false }));
        expect(navigation).toHaveFocus();
    });
});
