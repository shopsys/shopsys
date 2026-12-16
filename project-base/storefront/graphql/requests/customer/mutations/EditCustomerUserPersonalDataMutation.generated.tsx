// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { SimpleCustomerUserFragment } from '../fragments/SimpleCustomerUserFragment.generated';
import { CustomerUserRoleGroupFragment } from '../fragments/CustomerUserRoleGroupGragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** Available customer user roles */
export type TypeCustomerUserRoleEnum =
  | 'ROLE_API_ALL'
  | 'ROLE_API_CART_AND_ORDER_CREATION'
  | 'ROLE_API_COMPANY_COMPLAINTS_VIEW'
  | 'ROLE_API_COMPANY_ORDERS_VIEW'
  | 'ROLE_API_COMPLAINT_CREATION'
  | 'ROLE_API_CUSTOMER_SEES_PRICES'
  | 'ROLE_API_CUSTOMER_SELF_MANAGE'
  | 'ROLE_API_MANAGE_COMPANY_DATA'
  | 'ROLE_API_MANAGE_CUSTOMERS';

export type TypeEditCustomerUserPersonalDataInput = {
  /** UUID */
  customerUserUuid?: string | null | undefined;
  /** Customer user first name */
  firstName: string;
  /** Customer user last name */
  lastName: string;
  /** Whether customer user should receive newsletters or not */
  newsletterSubscription: boolean;
  /** Customer user role group uuid. */
  roleGroupUuid: string;
  /** The customer's telephone */
  telephone: TypePhoneDataInput;
};

/** Represents phone number input */
export type TypePhoneDataInput = {
  /** Phone prefix country code in ISO 3166-1 alpha-2 */
  countryCode: string;
  /** Phone number without prefix */
  number: string;
  /** Phone prefix (eg. +420) */
  prefix: string;
};

export type TypeEditCustomerUserPersonalDataMutationVariables = Exact<{
  input: Types.TypeEditCustomerUserPersonalDataInput;
}>;


export type TypeEditCustomerUserPersonalDataMutation = { EditCustomerUserPersonalData:
    | { __typename: 'CompanyCustomerUser', uuid: string, firstName: string | null, lastName: string | null, email: string, telephone: string | null, roles: Array<Types.TypeCustomerUserRoleEnum>, canRoleGroupBeChangedByCurrentCustomerUser: boolean, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, roleGroup: { __typename: 'CustomerUserRoleGroup', uuid: string, name: string } }
    | { __typename: 'CurrentCompanyCustomerUser', uuid: string, firstName: string | null, lastName: string | null, email: string, telephone: string | null, roles: Array<Types.TypeCustomerUserRoleEnum>, canRoleGroupBeChangedByCurrentCustomerUser: boolean, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, roleGroup: { __typename: 'CustomerUserRoleGroup', uuid: string, name: string } }
    | { __typename: 'CurrentRegularCustomerUser', uuid: string, firstName: string | null, lastName: string | null, email: string, telephone: string | null, roles: Array<Types.TypeCustomerUserRoleEnum>, canRoleGroupBeChangedByCurrentCustomerUser: boolean, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, roleGroup: { __typename: 'CustomerUserRoleGroup', uuid: string, name: string } }
    | { __typename: 'RegularCustomerUser', uuid: string, firstName: string | null, lastName: string | null, email: string, telephone: string | null, roles: Array<Types.TypeCustomerUserRoleEnum>, canRoleGroupBeChangedByCurrentCustomerUser: boolean, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, roleGroup: { __typename: 'CustomerUserRoleGroup', uuid: string, name: string } }
   };


export const EditCustomerUserPersonalDataMutationDocument = gql`
    mutation EditCustomerUserPersonalDataMutation($input: EditCustomerUserPersonalDataInput!) {
  EditCustomerUserPersonalData(input: $input) {
    ...SimpleCustomerUserFragment
  }
}
    ${SimpleCustomerUserFragment}
${CustomerUserRoleGroupFragment}`;

export function useEditCustomerUserPersonalDataMutation() {
  return Urql.useMutation<TypeEditCustomerUserPersonalDataMutation, TypeEditCustomerUserPersonalDataMutationVariables>(EditCustomerUserPersonalDataMutationDocument);
};