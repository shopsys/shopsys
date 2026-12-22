import type { PublicRuntimeConfig } from 'envConfig';
import { getServerSideProps } from 'pages/robots.txt';
// biome-ignore lint/style/noRestrictedImports: Exercise SSR with a controlled GraphQL transport.
import { createClient as createUrqlClient, fetchExchange, ssrExchange } from 'urql';
import { createClient } from 'urql/createClient';
import { expect, test, vi } from 'vitest';

vi.mock('utils/serverSide/getServerSidePropsWrapper', () => ({
    getServerSidePropsWrapper: (callback: unknown) => callback,
}));
vi.mock('urql/createClient', () => ({ createClient: vi.fn() }));
vi.mock('envConfig', async (importOriginal) => {
    const envConfig = await importOriginal<typeof import('envConfig')>();
    const { defaultTestConfig } = await import('vitest/helpers/mockPublicConfig');
    const [englishDomain, czechDomain, slovakDomain] = defaultTestConfig.domains;
    // The Slovak domain shares the host with the English one and differs by the locale in the path.
    const domains = [englishDomain, czechDomain, { ...slovakDomain, url: 'https://test1.example.com/sk/' }];

    return {
        ...envConfig,
        getPublicConfigProperty: (key: keyof PublicRuntimeConfig) =>
            key === 'domains' ? domains : envConfig.getPublicConfigProperty(key),
    };
});
// The Czech domain has its own host. The product comparison and the order detail are left out on the Slovak domain,
// the customer section on the English one and the other pages of robots.txt on every domain.
vi.mock('config/routes', () => ({
    routes: {
        '/cart': { 1: '/cart', 2: '/kosik', 3: '/kosik' },
        '/product-comparison': { 1: '/product-comparison' },
        '/order-detail/:urlHash': { 1: '/order-detail/:urlHash' },
        '/customer': { 3: '/zakaznik' },
    },
}));

const requestRobotsTxt = async (): Promise<string> => {
    const cache = ssrExchange({ isClient: false });
    const write = vi.fn();
    vi.mocked(createClient).mockReturnValue(
        createUrqlClient({
            url: 'https://api.example.com/graphql',
            exchanges: [cache, fetchExchange],
            fetch: async () => Response.json({ data: { settings: { seo: { robotsTxtContent: null } } } }),
        }),
    );

    await getServerSideProps({ redisClient: undefined, ssrExchange: cache, t: (key: string) => key })({
        req: { headers: { host: 'test1.example.com', 'x-forwarded-proto': 'https' } },
        res: { setHeader: vi.fn(), write, end: vi.fn() },
        locale: 'default',
    });

    return write.mock.calls[0][0];
};

const isPageRule = (line: string): boolean => line.startsWith('Disallow: ') && !line.includes('?');

test('disallows only the pages that exist on the domains of the host', async () => {
    const pageRules = (await requestRobotsTxt()).split('\n').filter(isPageRule);

    expect(pageRules).toEqual([
        'Disallow: /cart',
        'Disallow: /product-comparison',
        'Disallow: /order-detail/*',
        'Disallow: /sk/kosik',
        'Disallow: /sk/zakaznik/*',
    ]);
});
