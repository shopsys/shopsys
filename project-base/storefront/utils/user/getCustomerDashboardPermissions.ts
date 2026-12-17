import { TypeCustomerUserRoleEnum } from 'graphql/types';

export const getCustomerDashboardPermissions = (
    customerUserRoles: TypeCustomerUserRoleEnum[],
    isCompanyUser: boolean,
) => {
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

    const canViewOrders = canCreateOrder || canViewCompanyOrders;
    const canViewComplaints = canCreateComplaint || canViewCompanyComplaints;

    return {
        canCreateOrder,
        canViewCompanyOrders,
        canCreateComplaint,
        canViewCompanyComplaints,
        canViewOrders,
        canViewComplaints,
        canViewDashboard: canViewOrders || canViewComplaints,
    };
};
