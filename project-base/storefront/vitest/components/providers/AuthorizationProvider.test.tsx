import { renderHook } from '@testing-library/react';
import { AuthorizationProvider, useAuthorization } from 'components/providers/AuthorizationProvider';
import { TypeCurrentCustomerUserQuery } from 'graphql/requests/customer/queries/CurrentCustomerUserQuery.generated';
import { TypeCustomerUserRoleEnum } from 'graphql/types';
import { ReactNode } from 'react';
import { CustomerUserAreaEnum } from 'types/customer';
import { describe, expect, test, vi } from 'vitest';

const mockUseCurrentCustomerUserQueryData = vi.fn<() => TypeCurrentCustomerUserQuery | undefined>();

vi.mock('components/providers/CurrentCustomerUserProvider', () => ({
    useCurrentCustomerUserQueryData: () => mockUseCurrentCustomerUserQueryData(),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ type: CustomerUserAreaEnum.B2B }),
}));

const companyCustomerUserQueryData = {
    currentCustomerUser: {
        __typename: 'CurrentCompanyCustomerUser',
        uuid: 'company-user-uuid',
        roles: [
            TypeCustomerUserRoleEnum.RoleApiCustomerSeesPrices,
            TypeCustomerUserRoleEnum.RoleApiManageCustomers,
            TypeCustomerUserRoleEnum.RoleApiCompanyOrdersView,
        ],
        deliveryAddresses: [],
    },
} as unknown as TypeCurrentCustomerUserQuery;

const renderAuthorization = (customerUserRoles: TypeCustomerUserRoleEnum[] | undefined) => {
    const wrapper = ({ children }: { children: ReactNode }) => (
        <AuthorizationProvider customerUserRoles={customerUserRoles}>{children}</AuthorizationProvider>
    );

    return renderHook(() => useAuthorization(), { wrapper }).result.current;
};

describe('AuthorizationProvider', () => {
    test('uses the roles resolved on the server', () => {
        mockUseCurrentCustomerUserQueryData.mockReturnValue(companyCustomerUserQueryData);

        const authorization = renderAuthorization([TypeCustomerUserRoleEnum.RoleApiCustomerSeesPrices]);

        expect(authorization.canSeePrices).toBe(true);
        expect(authorization.canManageUsers).toBe(false);
        expect(authorization.canViewCompanyOrders).toBe(false);
    });

    test('uses the roles of the customer user loaded on the client when the page provides none', () => {
        mockUseCurrentCustomerUserQueryData.mockReturnValue(companyCustomerUserQueryData);

        const authorization = renderAuthorization(undefined);

        expect(authorization.isCompanyUser).toBe(true);
        expect(authorization.canManageUsers).toBe(true);
        expect(authorization.canViewCompanyOrders).toBe(true);
        expect(authorization.canCreateOrder).toBe(false);
    });

    test('grants all roles to a guest when the page provides none', () => {
        mockUseCurrentCustomerUserQueryData.mockReturnValue({ currentCustomerUser: null });

        const authorization = renderAuthorization(undefined);

        expect(authorization.canSeePrices).toBe(true);
        expect(authorization.canManagePersonalData).toBe(true);
    });

    test('grants no roles while the customer user is not loaded and the page provides none', () => {
        mockUseCurrentCustomerUserQueryData.mockReturnValue(undefined);

        const authorization = renderAuthorization(undefined);

        expect(authorization.canSeePrices).toBe(false);
        expect(authorization.canManagePersonalData).toBe(false);
    });
});
