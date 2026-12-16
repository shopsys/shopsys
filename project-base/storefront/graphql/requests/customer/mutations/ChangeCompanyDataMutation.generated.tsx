// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { CurrentCustomerUserFragment } from '../fragments/CurrentCustomerUserFragment.generated';
import { BaseCustomerUserFragment } from '../fragments/BaseCustomerUserFragment.generated';
import { CountryFragment } from '../../countries/fragments/CountryFragment.generated';
import { DeliveryAddressFragment } from '../fragments/DeliveryAddressFragment.generated';
import { CustomerUserRoleGroupFragment } from '../fragments/CustomerUserRoleGroupGragment.generated';
import { SalesRepresentativeFragment } from '../fragments/SalesRepresentativeFragment.generated';
import { LoginInfoFragment } from '../fragments/LoginInfoFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeChangeCompanyDataInput = {
  /** UUID */
  billingAddressUuid?: string | null | undefined;
  /** Billing address city name (will be on the tax invoice) */
  city: string;
  /** Determines whether the customer is a company or not. */
  companyCustomer?: boolean | null | undefined;
  /** The customer’s company name (required when companyCustomer is true) */
  companyName?: string | null | undefined;
  /** The customer’s company identification number (required when companyCustomer is true) */
  companyNumber?: string | null | undefined;
  /** The customer’s company tax number (required when companyCustomer is true) */
  companyTaxNumber?: string | null | undefined;
  /** Billing address country code in ISO 3166-1 alpha-2 (Country will be on the tax invoice) */
  country: string;
  /** Billing address zip code (will be on the tax invoice) */
  postcode: string;
  /** Billing address street name (will be on the tax invoice) */
  street: string;
};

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

/** One of the possible methods of the customer user login */
export type TypeLoginTypeEnum =
  | 'admin'
  | 'facebook'
  | 'google'
  | 'seznam'
  | 'web';

export type TypeChangeCompanyDataMutationVariables = Exact<{
  input: Types.TypeChangeCompanyDataInput;
}>;


export type TypeChangeCompanyDataMutation = { ChangeCompanyData:
    | { __typename: 'CurrentCompanyCustomerUser', companyName: string | null, companyNumber: string | null, companyTaxNumber: string | null, uuid: string, firstName: string | null, lastName: string | null, email: string, telephone: string | null, billingAddressUuid: string, street: string | null, city: string | null, postcode: string | null, newsletterSubscription: boolean, pricingGroup: string, hasPasswordSet: boolean, roles: Array<Types.TypeCustomerUserRoleEnum>, loginInfo: { __typename: 'LoginInfo', externalId: string | null, loginType: Types.TypeLoginTypeEnum }, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, country: { __typename: 'Country', name: string, code: string } | null, defaultDeliveryAddress: { __typename: 'DeliveryAddress', uuid: string, companyName: string | null, street: string | null, city: string | null, postcode: string | null, telephone: string | null, firstName: string | null, lastName: string | null, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, country: { __typename: 'Country', name: string, code: string } | null } | null, deliveryAddresses: Array<{ __typename: 'DeliveryAddress', uuid: string, companyName: string | null, street: string | null, city: string | null, postcode: string | null, telephone: string | null, firstName: string | null, lastName: string | null, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, country: { __typename: 'Country', name: string, code: string } | null }>, roleGroup: { __typename: 'CustomerUserRoleGroup', uuid: string, name: string }, salesRepresentative: { __typename: 'SalesRepresentative', email: string | null, firstName: string | null, lastName: string | null, telephone: string | null, uuid: string, image: { url: string, name: string | null } | null, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null } | null }
    | { __typename: 'CurrentRegularCustomerUser', uuid: string, firstName: string | null, lastName: string | null, email: string, telephone: string | null, billingAddressUuid: string, street: string | null, city: string | null, postcode: string | null, newsletterSubscription: boolean, pricingGroup: string, hasPasswordSet: boolean, roles: Array<Types.TypeCustomerUserRoleEnum>, loginInfo: { __typename: 'LoginInfo', externalId: string | null, loginType: Types.TypeLoginTypeEnum }, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, country: { __typename: 'Country', name: string, code: string } | null, defaultDeliveryAddress: { __typename: 'DeliveryAddress', uuid: string, companyName: string | null, street: string | null, city: string | null, postcode: string | null, telephone: string | null, firstName: string | null, lastName: string | null, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, country: { __typename: 'Country', name: string, code: string } | null } | null, deliveryAddresses: Array<{ __typename: 'DeliveryAddress', uuid: string, companyName: string | null, street: string | null, city: string | null, postcode: string | null, telephone: string | null, firstName: string | null, lastName: string | null, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, country: { __typename: 'Country', name: string, code: string } | null }>, roleGroup: { __typename: 'CustomerUserRoleGroup', uuid: string, name: string }, salesRepresentative: { __typename: 'SalesRepresentative', email: string | null, firstName: string | null, lastName: string | null, telephone: string | null, uuid: string, image: { url: string, name: string | null } | null, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null } | null }
   };


export const ChangeCompanyDataMutationDocument = gql`
    mutation ChangeCompanyDataMutation($input: ChangeCompanyDataInput!) {
  ChangeCompanyData(input: $input) {
    ...CurrentCustomerUserFragment
  }
}
    ${CurrentCustomerUserFragment}
${BaseCustomerUserFragment}
${CountryFragment}
${DeliveryAddressFragment}
${CustomerUserRoleGroupFragment}
${SalesRepresentativeFragment}
${LoginInfoFragment}`;

export function useChangeCompanyDataMutation() {
  return Urql.useMutation<TypeChangeCompanyDataMutation, TypeChangeCompanyDataMutationVariables>(ChangeCompanyDataMutationDocument);
};