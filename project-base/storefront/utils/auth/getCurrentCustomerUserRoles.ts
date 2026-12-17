import {
    CurrentCustomerUserAuthQueryDocument,
    TypeCurrentCustomerUserAuthQuery,
} from 'graphql/requests/customer/queries/CurrentCustomerUserAuthQuery.generated';
import {
    CurrentCustomerUserQueryDocument,
    TypeCurrentCustomerUserQuery,
} from 'graphql/requests/customer/queries/CurrentCustomerUserQuery.generated';
import { TypeCustomerUserRoleEnum } from 'graphql/types';
import { Client } from 'urql';

/**
 * @param customerUser null for a guest, undefined when the customer user is not loaded yet
 */
export const getCustomerUserRoles = (
    customerUser: { roles: TypeCustomerUserRoleEnum[] } | null | undefined,
): TypeCustomerUserRoleEnum[] => {
    if (customerUser === null) {
        return Object.values(TypeCustomerUserRoleEnum);
    }

    return customerUser?.roles ?? [];
};

export const getCurrentCustomerUserRoles = (currentClient: Client): TypeCustomerUserRoleEnum[] => {
    const authCustomerQueryResult = currentClient.readQuery<TypeCurrentCustomerUserAuthQuery>(
        CurrentCustomerUserAuthQueryDocument,
        {},
    );
    if (authCustomerQueryResult?.data?.currentCustomerUser !== undefined) {
        return getCustomerUserRoles(authCustomerQueryResult.data.currentCustomerUser);
    }

    const fullCustomerQueryResult = currentClient.readQuery<TypeCurrentCustomerUserQuery>(
        CurrentCustomerUserQueryDocument,
        {},
    );

    return getCustomerUserRoles(fullCustomerQueryResult?.data?.currentCustomerUser);
};
