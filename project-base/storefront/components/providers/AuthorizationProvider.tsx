import { useCurrentCustomerData } from 'connectors/customer/CurrentCustomer';
import { TypeCustomerUserRoleEnum } from 'graphql/types';
import { createContext, useContext } from 'react';
import { CustomerUserAreaEnum } from 'types/customer';
import { getCustomerUserRoles } from 'utils/auth/getCurrentCustomerUserRoles';
import { getCustomerDashboardPermissions } from 'utils/user/getCustomerDashboardPermissions';
import { useCurrentCustomerUserQueryData } from './CurrentCustomerUserProvider';
import { useDomainConfig } from './DomainConfigProvider';

const CustomerUserRolesContext = createContext<TypeCustomerUserRoleEnum[] | null>(null);

type AuthorizationProviderProps = {
    /**
     * Roles resolved on the server; undefined on the error page, which has no server-side customer user
     * data, so the roles are taken from the customer user loaded on the client
     */
    customerUserRoles: TypeCustomerUserRoleEnum[] | undefined;
};

export const AuthorizationProvider: FC<AuthorizationProviderProps> = ({ customerUserRoles, children }) => {
    const currentCustomerUserQueryData = useCurrentCustomerUserQueryData();
    const resolvedCustomerUserRoles =
        customerUserRoles ?? getCustomerUserRoles(currentCustomerUserQueryData?.currentCustomerUser);

    return (
        <CustomerUserRolesContext.Provider value={resolvedCustomerUserRoles}>
            {children}
        </CustomerUserRolesContext.Provider>
    );
};

export const useAuthorization = () => {
    const { type } = useDomainConfig();
    const customerUserRoles = useContext(CustomerUserRolesContext);

    if (!customerUserRoles) {
        throw new Error(`useAuthorization must be use within AuthorizationProvider`);
    }

    const currentCustomerUser = useCurrentCustomerData();

    const isB2B = type === CustomerUserAreaEnum.B2B;
    const isCompanyUser = isB2B && currentCustomerUser?.companyCustomer;

    const canSeePrices = customerUserRoles.includes(TypeCustomerUserRoleEnum.RoleApiCustomerSeesPrices);
    const canManageUsers = isCompanyUser && customerUserRoles.includes(TypeCustomerUserRoleEnum.RoleApiManageCustomers);
    const canManageCompanyData =
        !isCompanyUser || customerUserRoles.includes(TypeCustomerUserRoleEnum.RoleApiManageCompanyData);
    const canManagePersonalData = customerUserRoles.includes(TypeCustomerUserRoleEnum.RoleApiCustomerSelfManage);

    const dashboardPermissions = getCustomerDashboardPermissions(customerUserRoles, !!isCompanyUser);

    return {
        currentCustomerUserUuid: currentCustomerUser?.uuid,
        isB2B,
        isCompanyUser,
        canManageUsers,
        canManageCompanyData,
        canManagePersonalData,
        ...dashboardPermissions,
        canSeePrices,
        canRequestWithdrawal: dashboardPermissions.canCreateOrder,
    };
};
