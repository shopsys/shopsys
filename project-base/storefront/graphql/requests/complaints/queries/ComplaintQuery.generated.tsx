// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { ComplaintDetailFragment } from '../fragments/ComplaintDetailFragment.generated';
import { CountryFragment } from '../../countries/fragments/CountryFragment.generated';
import { ComplaintResolutionFragment } from '../fragments/ComplaintResolutionFragment.generated';
import { ComplaintItemFragment } from '../fragments/ComplaintItemFragment.generated';
import { OrderItemAdditionalServiceFragment } from '../../orders/fragments/OrderItemAdditionalServiceFragment.generated';
import { ImageFragment } from '../../images/fragments/ImageFragment.generated';
import { PriceFragment } from '../../prices/fragments/PriceFragment.generated';
import { FileFragment } from '../../files/fragments/FileFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** Status of complaint */
export type TypeComplaintStatusEnum =
  /** In progress */
  | 'in_progress'
  /** New */
  | 'new'
  /** Resolved */
  | 'resolved';

/** One of possible types of the order item */
export type TypeOrderItemTypeEnum =
  | 'additionalService'
  | 'discount'
  | 'payment'
  | 'product'
  | 'productGift'
  | 'promotion'
  | 'rounding'
  | 'transport';

export type TypeComplaintQueryVariables = Exact<{
  complaintNumber: string;
}>;


export type TypeComplaintQuery = { complaint: { uuid: string, number: string, createdAt: string, email: string, deliveryFirstName: string, deliveryLastName: string, deliveryCompanyName: string | null, deliveryTelephone: string | null, deliveryStreet: string, deliveryCity: string, deliveryPostcode: string, bankAccountNumber: string | null, status: string, statusType: Types.TypeComplaintStatusEnum, manualDocumentNumber: string | null, deliveryCountry: { __typename: 'Country', name: string, code: string }, preferredResolution: { name: string, value: string }, items: Array<{ uuid: string, quantity: number, description: string, catnum: string | null, productName: string, orderItem: { __typename: 'OrderItem', uuid: string, unit: string | null, totalPrice: { priceWithVat: string }, relatedItems: Array<{ __typename: 'OrderItem', deliveryDaysExtension: number | null, uuid: string, name: string, catnum: string | null, quantity: number, unit: string | null, type: Types.TypeOrderItemTypeEnum, mainImage: { __typename: 'Image', name: string | null, url: string } | null, unitPrice: { __typename: 'Price', priceWithVat: string, priceWithoutVat: string, vatAmount: string }, totalPrice: { __typename: 'Price', priceWithVat: string, priceWithoutVat: string, vatAmount: string } }> } | null, files: Array<{ __typename: 'File', anchorText: string, url: string, viewUrl: string | null, filesize: number | null, extension: string | null }> | null, product: { fullName: string, slug: string, isVisible: boolean, mainCategory: { name: string } | null, mainImage: { __typename: 'Image', name: string | null, url: string } | null } | null }>, order: { __typename: 'Order', uuid: string, number: string, customerUser: { uuid: string } | null } | null } };


export const ComplaintQueryDocument = gql`
    query ComplaintQuery($complaintNumber: String!) {
  complaint(number: $complaintNumber) {
    ...ComplaintDetailFragment
  }
}
    ${ComplaintDetailFragment}
${CountryFragment}
${ComplaintResolutionFragment}
${ComplaintItemFragment}
${OrderItemAdditionalServiceFragment}
${ImageFragment}
${PriceFragment}
${FileFragment}`;

export function useComplaintQuery(options: Omit<Urql.UseQueryArgs<TypeComplaintQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeComplaintQuery, TypeComplaintQueryVariables>({ query: ComplaintQueryDocument, ...options });
};