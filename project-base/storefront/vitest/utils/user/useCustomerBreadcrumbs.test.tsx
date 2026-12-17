import { renderHook } from '@testing-library/react';
import { AuthorizationProvider } from 'components/providers/AuthorizationProvider';
import { DomainConfigProvider } from 'components/providers/DomainConfigProvider';
import { TypeCustomerUserRoleEnum } from 'graphql/types';
import { useCustomerBreadcrumbs } from 'utils/user/useCustomerBreadcrumbs';
import { expect, test, vi } from 'vitest';
import { defaultTestConfig } from 'vitest/helpers/mockPublicConfig';

vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

vi.mock('connectors/customer/CurrentCustomer', () => ({
    useCurrentCustomerData: () => ({ uuid: 'customer', companyCustomer: true }),
}));

test.each([
    [0, [], '/customer'],
    [1, [TypeCustomerUserRoleEnum.RoleApiCompanyOrdersView], '/zakaznik'],
    [2, [TypeCustomerUserRoleEnum.RoleApiCompanyComplaintsView], '/zakaznik'],
    [1, [], null],
] as const)('builds the trail for domain %i and roles %j', (domainIndex, roles, slug) => {
    const orders = { __typename: 'Link', name: 'Orders', slug: '/orders' } as const;
    const detail = { __typename: 'Link', name: 'O123', slug: '' } as const;
    const { result } = renderHook(() => useCustomerBreadcrumbs([orders, detail]), {
        wrapper: ({ children }) => (
            <DomainConfigProvider domainConfig={defaultTestConfig.domains[domainIndex]}>
                <AuthorizationProvider customerUserRoles={[...roles]}>{children}</AuthorizationProvider>
            </DomainConfigProvider>
        ),
    });

    expect(result.current).toEqual(
        slug ? [{ __typename: 'Link', name: 'Account overview', slug }, orders, detail] : [orders, detail],
    );
});
