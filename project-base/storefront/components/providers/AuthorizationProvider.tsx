import { useCurrentCustomerData } from 'connectors/customer/CurrentCustomer';
import { TypeCustomerUserRoleEnum } from 'graphql/types';
import { createContext, useContext } from 'react';
import { CustomerUserAreaEnum } from 'types/customer';
import { getCustomerDashboardPermissions } from 'utils/user/getCustomerDashboardPermissions';
import { useDomainConfig } from './DomainConfigProvider';

const CustomerUserRolesContext = createContext<TypeCustomerUserRoleEnum[] | null>(null);

type AuthorizationProviderProps = {
    customerUserRoles: TypeCustomerUserRoleEnum[];
};

export const AuthorizationProvider: FC<AuthorizationProviderProps> = ({ customerUserRoles, children }) => {
    return <CustomerUserRolesContext.Provider value={customerUserRoles}>{children}</CustomerUserRolesContext.Provider>;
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
