// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { DeliveryAddressFragment } from '../fragments/DeliveryAddressFragment.generated';
import { CountryFragment } from '../../countries/fragments/CountryFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeDeleteDeliveryAddressMutationVariables = Exact<{
  deliveryAddressUuid: string;
}>;


export type TypeDeleteDeliveryAddressMutation = { DeleteDeliveryAddress: Array<{ __typename: 'DeliveryAddress', uuid: string, companyName: string | null, street: string | null, city: string | null, postcode: string | null, telephone: string | null, firstName: string | null, lastName: string | null, telephoneData: { prefix: string | null, countryCode: string | null, number: string } | null, country: { __typename: 'Country', name: string, code: string } | null }> };


export const DeleteDeliveryAddressMutationDocument = gql`
    mutation DeleteDeliveryAddressMutation($deliveryAddressUuid: Uuid!) {
  DeleteDeliveryAddress(deliveryAddressUuid: $deliveryAddressUuid) {
    ...DeliveryAddressFragment
  }
}
    ${DeliveryAddressFragment}
${CountryFragment}`;

export function useDeleteDeliveryAddressMutation() {
  return Urql.useMutation<TypeDeleteDeliveryAddressMutation, TypeDeleteDeliveryAddressMutationVariables>(DeleteDeliveryAddressMutationDocument);
};