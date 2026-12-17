import { TypeCustomerUserRoleEnum } from 'graphql/types';
import { getServerSideProps } from 'pages/customer';
import { CustomerUserAreaEnum } from 'types/customer';
// biome-ignore lint/style/noRestrictedImports: Exercise SSR with a controlled GraphQL transport.
import { createClient as createUrqlClient, fetchExchange, ssrExchange } from 'urql';
import { createClient } from 'urql/createClient';
import { expect, test, vi } from 'vitest';
import { defaultTestConfig } from 'vitest/helpers/mockPublicConfig';

vi.mock('utils/serverSide/getServerSidePropsWrapper', () => ({
    getServerSidePropsWrapper: (callback: unknown) => callback,
}));
vi.mock('urql/createClient', () => ({ createClient: vi.fn() }));

const requestDashboard = async (domainIndex: number, roles: TypeCustomerUserRoleEnum[]) => {
    const cache = ssrExchange({ isClient: false });
    const domainConfig = { ...defaultTestConfig.domains[domainIndex], type: CustomerUserAreaEnum.B2B };
    vi.mocked(createClient).mockReturnValue(
        createUrqlClient({
            url: 'https://api.example.com/graphql',
            exchanges: [cache, fetchExchange],
            fetch: async () =>
                Response.json({
                    data: {
                        currentCustomerUser: { __typename: 'CurrentCompanyCustomerUser', uuid: 'customer', roles },
                    },
                }),
        }),
    );

    return getServerSideProps({ domainConfig, ssrExchange: cache, t: (key: string) => key })({
        req: { headers: { 'x-nextjs-data': '1' } },
        res: { setHeader: vi.fn() },
        query: {},
        resolvedUrl: '/customer',
    });
};

test.each([
    [0, '/customer/edit-profile'],
    [1, '/zakaznik/upravit-udaje'],
    [2, '/zakaznik/upravit-udaje'],
] as const)('redirects a catalog user to the profile on domain %i', async (domainIndex, destination) => {
    expect(await requestDashboard(domainIndex, [])).toEqual({ redirect: { permanent: false, destination } });
});

test.each([TypeCustomerUserRoleEnum.RoleApiCompanyOrdersView, TypeCustomerUserRoleEnum.RoleApiCompanyComplaintsView])(
    'serves the dashboard to a company user with %s',
    async (role) => {
        expect(await requestDashboard(1, [role])).toHaveProperty('props.customerUserRoles', [role]);
    },
);
