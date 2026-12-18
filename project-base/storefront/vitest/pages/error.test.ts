import { NextPageContext } from 'next';
import ErrorPage from 'pages/_error';
import { getDomainConfig } from 'utils/domain/domainConfig';
import { logException } from 'utils/errors/logException';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const errorDebugging = vi.hoisted(() => ({ enabled: false }));

vi.mock('components/Pages/ErrorPage/Error404Content', () => ({ Error404Content: () => null }));
vi.mock('components/Pages/ErrorPage/Error500Content', () => ({ Error500Content: () => null }));
vi.mock('components/Pages/ErrorPage/MinimalErrorContent', () => ({ MinimalErrorContent: () => null }));
vi.mock('next-translate/loadNamespaces', () => ({ default: vi.fn().mockResolvedValue({}) }));
vi.mock('utils/cookies/cookiesStore', () => ({ getCookiesStoreState: vi.fn() }));
vi.mock('utils/domain/domainConfig', () => ({ getDomainConfig: vi.fn() }));
vi.mock('utils/domain/getClientDomainConfig', () => ({
    getClientDomainConfig: () => {
        throw new Error('Unknown domain');
    },
}));
vi.mock('utils/errors/logException', () => ({ logException: vi.fn() }));
vi.mock('utils/errors/isWithErrorDebugging', () => ({
    get isWithErrorDebugging() {
        return errorDebugging.enabled;
    },
}));

describe('ErrorPage.getInitialProps', () => {
    beforeEach(() => {
        errorDebugging.enabled = false;
    });

    test('reports the original runtime exception without passing it to the page props', async () => {
        const error = new TypeError('Page rendering failed');
        const context = { err: error } as NextPageContext;

        const props = await ErrorPage.getInitialProps!(context);

        expect(vi.mocked(logException).mock.calls[0][0]).toBe(error);
        expect(logException).toHaveBeenCalledWith(error, {
            location: 'ErrorPage.getInitialProps',
            statusCode: 500,
        });
        expect(props).toEqual({ statusCode: 500, err: undefined });
    });

    test('passes the runtime exception to the page props only when debugging', async () => {
        errorDebugging.enabled = true;
        const error = new TypeError('Page rendering failed');
        const context = { err: error } as NextPageContext;

        const props = await ErrorPage.getInitialProps!(context);

        expect(props).toEqual({
            statusCode: 500,
            err: JSON.stringify({ name: error.name, message: error.message, stack: error.stack }),
        });
    });

    test('reports an Error with the status code when there is no original exception', async () => {
        const context = { res: { statusCode: 502 } } as NextPageContext;

        await ErrorPage.getInitialProps!(context);

        expect(logException).toHaveBeenCalledWith(new Error('Unknown error'), {
            location: 'ErrorPage.getInitialProps',
            statusCode: 502,
        });
    });

    test('includes the request path and method when no original exception is available', async () => {
        const context = {
            req: { url: '/products?token=secret#details', method: 'GET' },
            res: { statusCode: 502 },
        } as NextPageContext;

        await ErrorPage.getInitialProps!(context);

        expect(logException).toHaveBeenNthCalledWith(1, new Error('Unknown error'), {
            location: 'ErrorPage.getInitialProps',
            statusCode: 502,
            requestPath: '/products',
            requestMethod: 'GET',
        });
    });

    test('includes the client path when the server request is unavailable', async () => {
        const context = { asPath: '/cart?step=payment#summary' } as NextPageContext;

        await ErrorPage.getInitialProps!(context);

        expect(logException).toHaveBeenCalledExactlyOnceWith(new Error('Unknown error'), {
            location: 'ErrorPage.getInitialProps',
            statusCode: 500,
            requestPath: '/cart',
        });
    });

    test('does not report a not-found response', async () => {
        const context = { res: { statusCode: 404 } } as NextPageContext;

        await ErrorPage.getInitialProps!(context);

        expect(logException).not.toHaveBeenCalled();
    });

    test('preserves a domain configuration exception when falling back to minimal props', async () => {
        const error = new Error('Domain configuration failed');
        const context = { req: {}, res: { statusCode: 500 } } as NextPageContext;
        vi.mocked(getDomainConfig).mockImplementationOnce(() => {
            throw error;
        });

        const props = await ErrorPage.getInitialProps!(context);

        expect(vi.mocked(logException).mock.calls[1][0]).toBe(error);
        expect(logException).toHaveBeenLastCalledWith(error, {
            location: 'ErrorPage.getInitialProps.getDomainConfig',
            statusCode: 500,
        });
        expect(props).toEqual({ statusCode: 500, err: undefined });
    });
});
