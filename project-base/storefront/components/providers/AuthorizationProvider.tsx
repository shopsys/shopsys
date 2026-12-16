import { useCurrentCustomerData } from 'connectors/customer/CurrentCustomer';
import { TypeCustomerUserRoleEnum } from 'graphql/types';
import { createContext, useContext } from 'react';
import { CustomerUserAreaEnum } from 'types/customer';
import { getCustomerUserRoles } from 'utils/auth/getCurrentCustomerUserRoles';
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

    const canCreateOrder = isCompanyUser
        ? customerUserRoles.includes(TypeCustomerUserRoleEnum.RoleApiCartAndOrderCreation)
        : true;

    const canViewCompanyOrders = isCompanyUser
        ? customerUserRoles.includes(TypeCustomerUserRoleEnum.RoleApiCompanyOrdersView)
        : true;

    const canCreateComplaint = isCompanyUser
        ? customerUserRoles.includes(TypeCustomerUserRoleEnum.RoleApiComplaintCreation) &&
          (canCreateOrder || canViewCompanyOrders)
        : true;

    const canViewCompanyComplaints = isCompanyUser
        ? customerUserRoles.includes(TypeCustomerUserRoleEnum.RoleApiCompanyComplaintsView)
        : true;

    const canRequestWithdrawal = isCompanyUser
        ? customerUserRoles.includes(TypeCustomerUserRoleEnum.RoleApiCartAndOrderCreation) &&
          (canCreateOrder || canViewCompanyOrders)
        : true;

    return {
        currentCustomerUserUuid: currentCustomerUser?.uuid,
        isB2B,
        isCompanyUser,
        canManageUsers,
        canManageCompanyData,
        canManagePersonalData,
        canCreateOrder,
        canViewCompanyOrders,
        canCreateComplaint,
        canViewCompanyComplaints,
        canSeePrices,
        canRequestWithdrawal,
    };
};
