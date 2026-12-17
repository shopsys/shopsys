// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { PriceFragment } from '../../prices/fragments/PriceFragment.generated';
import { ImageFragment } from '../../images/fragments/ImageFragment.generated';
import { SimplePaymentFragment } from '../../payments/fragments/SimplePaymentFragment.generated';
/** One of the possible methods of the payment type */
export type TypePaymentTypeEnum =
  | 'bankTransfer'
  | 'basic'
  | 'giftVoucher'
  | 'goPay';

/** One of the possible methods of the transport type */
export type TypeTransportTypeEnum =
  | 'common'
  | 'email'
  | 'packetery'
  | 'personal_pickup';

/** Reason why a transport cannot be selected for the given cart */
export type TypeTransportUnavailabilityReasonInCartEnum =
  | 'electronic_gift_voucher_only'
  | 'email_transport_not_allowed'
  | 'excluded_for_product'
  | 'personal_pickup_required';

export type TypeTransportWithAvailablePaymentsFragment = { __typename: 'Transport', uuid: string, name: string, description: string | null, expectedDeliveryDate: string | null, transportTypeCode: Types.TypeTransportTypeEnum, vatPercent: string, price: { __typename: 'Price', priceWithVat: string, priceWithoutVat: string, vatAmount: string }, mainImage: { __typename: 'Image', name: string | null, url: string } | null, group: { uuid: string, name: string, position: number, mainImage: { __typename: 'Image', name: string | null, url: string } | null } | null, payments: Array<{ __typename: 'Payment', uuid: string, name: string, description: string | null, instructions: string | null, type: Types.TypePaymentTypeEnum, price: { __typename: 'Price', priceWithVat: string, priceWithoutVat: string, vatAmount: string }, mainImage: { __typename: 'Image', name: string | null, url: string } | null, goPayPaymentMethod: { __typename: 'GoPayPaymentMethod', identifier: string, name: string, paymentGroup: string } | null }>, productsBlockingSelectionInCart: Array<{ reason: Types.TypeTransportUnavailabilityReasonInCartEnum, products: Array<
      | { uuid: string, fullName: string, mainCategory: { name: string } | null, mainImage: { __typename: 'Image', name: string | null, url: string } | null }
      | { uuid: string, fullName: string, mainCategory: { name: string } | null, mainImage: { __typename: 'Image', name: string | null, url: string } | null }
      | { uuid: string, fullName: string, mainCategory: { name: string } | null, mainImage: { __typename: 'Image', name: string | null, url: string } | null }
    > }> };

export const TransportWithAvailablePaymentsFragment = gql`
    fragment TransportWithAvailablePaymentsFragment on Transport {
  __typename
  uuid
  name
  description
  price {
    ...PriceFragment
  }
  mainImage {
    ...ImageFragment
  }
  group {
    uuid
    name
    position
    mainImage {
      ...ImageFragment
    }
  }
  payments {
    ...SimplePaymentFragment
  }
  expectedDeliveryDate
  transportTypeCode
  productsBlockingSelectionInCart {
    reason
    products {
      uuid
      fullName
      mainCategory {
        name
      }
      mainImage {
        ...ImageFragment
      }
    }
  }
  vatPercent
}
    ${PriceFragment}
${ImageFragment}
${SimplePaymentFragment}`;