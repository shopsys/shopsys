// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { PriceFragment } from '../../prices/fragments/PriceFragment.generated';
import { OrderItemAdditionalServiceFragment } from './OrderItemAdditionalServiceFragment.generated';
import { ImageFragment } from '../../images/fragments/ImageFragment.generated';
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

/** One of possible product types */
export type TypeProductTypeEnum =
  /** Basic product */
  | 'BASIC'
  /** Gift voucher delivered by email after the order is paid */
  | 'ELECTRONIC_GIFT_VOUCHER'
  /** Product with inquiry form instead of add to cart button */
  | 'INQUIRY'
  /** Gift voucher delivered printed as a regular product */
  | 'PRINTED_GIFT_VOUCHER';

/** One of the possible methods of the transport type */
export type TypeTransportTypeEnum =
  | 'common'
  | 'email'
  | 'packetery'
  | 'personal_pickup';

export type TypeOrderDetailItemFragment = { __typename: 'OrderItem', uuid: string, name: string, catnum: string | null, vatRate: string, quantity: number, remainingComplaintQuantity: number, unit: string | null, type: Types.TypeOrderItemTypeEnum, unitPrice: { __typename: 'Price', priceWithVat: string, priceWithoutVat: string, vatAmount: string }, totalPrice: { __typename: 'Price', priceWithVat: string, priceWithoutVat: string, vatAmount: string }, relatedItems: Array<{ __typename: 'OrderItem', deliveryDaysExtension: number | null, uuid: string, name: string, catnum: string | null, quantity: number, unit: string | null, type: Types.TypeOrderItemTypeEnum, mainImage: { __typename: 'Image', name: string | null, url: string } | null, unitPrice: { __typename: 'Price', priceWithVat: string, priceWithoutVat: string, vatAmount: string }, totalPrice: { __typename: 'Price', priceWithVat: string, priceWithoutVat: string, vatAmount: string } }>, order: { uuid: string, number: string, creationDate: string, customerUser:
      | { uuid: string }
      | { uuid: string }
      | { uuid: string }
      | { uuid: string }
     | null, withdrawalRequest: { __typename: 'OrderWithdrawalRequest' } | null }, product:
    | { fullName: string, uuid: string, slug: string, isVisible: boolean, isSellingDenied: boolean, isInquiryType: boolean, productType: Types.TypeProductTypeEnum, isCurrentlyOutOfStock: boolean, mainCategory: { name: string } | null, mainImage: { __typename: 'Image', name: string | null, url: string } | null }
    | { fullName: string, uuid: string, slug: string, isVisible: boolean, isSellingDenied: boolean, isInquiryType: boolean, productType: Types.TypeProductTypeEnum, isCurrentlyOutOfStock: boolean, mainCategory: { name: string } | null, mainImage: { __typename: 'Image', name: string | null, url: string } | null }
    | { fullName: string, uuid: string, slug: string, isVisible: boolean, isSellingDenied: boolean, isInquiryType: boolean, productType: Types.TypeProductTypeEnum, isCurrentlyOutOfStock: boolean, mainCategory: { name: string } | null, mainImage: { __typename: 'Image', name: string | null, url: string } | null }
   | null, transport: { name: string, transportTypeCode: Types.TypeTransportTypeEnum, mainImage: { __typename: 'Image', name: string | null, url: string } | null } | null, payment: { name: string, mainImage: { __typename: 'Image', name: string | null, url: string } | null } | null };

export const OrderDetailItemFragment = gql`
    fragment OrderDetailItemFragment on OrderItem {
  __typename
  uuid
  name
  catnum
  unitPrice {
    ...PriceFragment
  }
  totalPrice {
    ...PriceFragment
  }
  vatRate
  quantity
  remainingComplaintQuantity
  unit
  type
  relatedItems {
    ...OrderItemAdditionalServiceFragment
    deliveryDaysExtension
  }
  order {
    uuid
    number
    creationDate
    customerUser {
      uuid
    }
    withdrawalRequest {
      __typename
    }
  }
  product {
    fullName
    mainCategory {
      name
    }
    uuid
    slug
    isVisible
    isSellingDenied
    isInquiryType
    productType
    isCurrentlyOutOfStock
    mainImage {
      ...ImageFragment
    }
  }
  transport {
    name
    transportTypeCode
    mainImage {
      ...ImageFragment
    }
  }
  payment {
    name
    mainImage {
      ...ImageFragment
    }
  }
}
    ${PriceFragment}
${OrderItemAdditionalServiceFragment}
${ImageFragment}`;