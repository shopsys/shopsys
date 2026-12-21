import { getServerSideProps } from 'pages/login';
import { describe, expect, test, vi } from 'vitest';
import { defaultTestDomainConfig } from 'vitest/helpers/mockPublicConfig';

vi.mock('utils/serverSide/getServerSidePropsWrapper', () => ({
    getServerSidePropsWrapper: (callback: unknown) => callback,
}));
vi.mock('urql/createClient', () => ({ createClient: vi.fn() }));
vi.mock('utils/serverSide/initServerSideProps', () => ({
    initServerSideProps: vi.fn(async () => ({ props: {} })),
}));
vi.mock('utils/auth/isUserLoggedInSSR', () => ({ isUserLoggedInSSR: () => true }));

describe('login SSR of a logged-in customer', () => {
    const runSsr = (query: Record<string, string>) =>
        getServerSideProps({
            redisClient: undefined,
            domainConfig: defaultTestDomainConfig,
            ssrExchange: {},
            t: (key: string) => key,
        })({
            req: { headers: {} },
            res: { statusCode: 200, setHeader: vi.fn() },
            query,
            locale: 'default',
            resolvedUrl: '/login',
        });

    test.each([
        ['cart', '/cart'],
        ['customer-mcp/authorize?client_id=abc&state=x%2By', '/customer-mcp/authorize?client_id=abc&state=x%2By'],
        ['/customer/orders#latest', '/customer/orders#latest'],
    ])('redirects to the e-shop page %s', async (redirectTarget, expectedDestination) => {
        expect(await runSsr({ r: redirectTarget })).toEqual({
            redirect: { statusCode: 302, destination: expectedDestination },
        });
    });

    test.each([
        '//attacker.example/customer',
        '/\\attacker.example/customer',
        '/\t/attacker.example/customer',
        'https://attacker.example/customer',
        'https://test1.example.com//attacker.example/customer',
    ])('redirects to the homepage instead of another website %s', async (redirectTarget) => {
        expect(await runSsr({ r: redirectTarget })).toEqual({ redirect: { statusCode: 302, destination: '/' } });
    });

    test('redirects to the homepage without a redirect target', async () => {
        expect(await runSsr({})).toEqual({ redirect: { statusCode: 302, destination: '/' } });
    });
});
