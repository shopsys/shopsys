import { render, screen } from '@testing-library/react';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import MyApp from 'pages/_app';
import { ComponentType, ReactNode } from 'react';
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

const { runtime, PassThrough } = vi.hoisted(() => ({
    runtime: { isUrqlBroken: false },
    PassThrough: ({ children }: { children?: ReactNode }) => children,
}));

vi.mock('next/dynamic', async () => {
    const { lazy, Suspense } = await import('react');

    return {
        default: (loader: () => Promise<ComponentType<any>>) => {
            const Component = lazy(async () => ({ default: await loader() }));

            return (props: any) => (
                <Suspense fallback={null}>
                    <Component {...props} />
                </Suspense>
            );
        },
    };
});

vi.mock('components/Layout/UrqlWrapper', () => ({
    UrqlWrapper: ({ children }: { children: ReactNode }) => {
        if (runtime.isUrqlBroken) {
            throw new Error('GraphQL client failed');
        }

        return <>{children}</>;
    },
}));
vi.mock('components/Pages/App/AppPageContent', () => ({
    AppPageContent: ({ Component, pageProps }: { Component: ComponentType<any>; pageProps: any }) => (
        <Component {...pageProps} />
    ),
}));
vi.mock('components/Pages/ErrorPage/Error500ContentWithBoundary', () => ({
    Error500ContentWithBoundary: () => <p>Full error page for {useDomainConfig().url}</p>,
}));
vi.mock('components/Pages/ErrorPage/MinimalErrorContent', () => ({
    MinimalErrorContent: ({ err }: { err: string }) => <p>Minimal error page: {err}</p>,
}));
vi.mock('components/Basic/Head/LogoMetadata', () => ({ LogoMetadata: () => null }));
vi.mock('components/Basic/Tooltip/Tooltip', () => ({ TooltipProvider: PassThrough }));
vi.mock('components/Layout/RouteAccessibilityManager', () => ({ RouteAccessibilityManager: PassThrough }));
vi.mock('components/Layout/RouteAnnouncer', () => ({ RouteAnnouncer: () => null }));
vi.mock('components/Pages/App/DeferredToastContainer', () => ({ DeferredToastContainer: () => null }));
vi.mock('components/providers/AuthorizationProvider', () => ({ AuthorizationProvider: PassThrough }));
vi.mock('components/providers/CachedI18nProvider', () => ({ CachedI18nProvider: PassThrough }));
vi.mock('components/providers/CookiesStoreProvider', () => ({ CookiesStoreProvider: PassThrough }));
vi.mock('components/providers/CurrentCustomerUserProvider', () => ({ CurrentCustomerUserProvider: PassThrough }));
vi.mock('components/providers/PersistStoreProvider', () => ({ PersistStoreProvider: PassThrough }));
vi.mock('components/providers/ProductListsProvider', () => ({ ProductListsProvider: PassThrough }));
vi.mock('gtm/context/GtmProvider', () => ({ GtmProvider: PassThrough }));
vi.mock('framer-motion', () => ({ LazyMotion: PassThrough, MotionConfig: PassThrough }));
vi.mock('utils/errors/logErrorBoundary', () => ({ logErrorBoundary: vi.fn() }));
vi.mock('utils/errors/logException', () => ({ logException: vi.fn() }));
vi.mock('utils/formaters/formatDate', () => ({ initIntlDateTimeFormatterLocale: vi.fn() }));

const BrokenPage = () => {
    throw new Error('Page rendering failed');
};

const renderApp = () =>
    render(
        <MyApp
            Component={BrokenPage}
            pageProps={{ domainConfig: { url: 'https://shop.example/', defaultLocale: 'en' } }}
            router={{} as never}
        />,
    );

describe('MyApp error boundaries', () => {
    beforeAll(() => {
        // React reports every caught render error to the console.
        vi.spyOn(globalThis.console, 'error').mockImplementation(() => undefined);
    });

    afterAll(() => {
        vi.restoreAllMocks();
    });

    beforeEach(() => {
        runtime.isUrqlBroken = false;
    });

    test('shows the full error page with access to the domain config when a page fails', async () => {
        renderApp();

        expect(await screen.findByText('Full error page for https://shop.example/')).toBeInTheDocument();
    });

    test('shows the minimal error page when a provider fails', async () => {
        runtime.isUrqlBroken = true;

        renderApp();

        expect(await screen.findByText('Minimal error page: GraphQL client failed')).toBeInTheDocument();
    });
});
