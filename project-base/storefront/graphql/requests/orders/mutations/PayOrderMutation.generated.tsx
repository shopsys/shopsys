// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { GoPayCreatePaymentSetupFragment } from '../fragments/GoPayCreatePaymentSetupFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypePayOrderMutationVariables = Exact<{
  orderUuid: string;
  orderUrlHash?: string | null | undefined;
}>;


export type TypePayOrderMutation = { PayOrder: { goPayCreatePaymentSetup: { gatewayUrl: string, goPayId: string, embedJs: string } | null } };


export const PayOrderMutationDocument = gql`
    mutation PayOrderMutation($orderUuid: Uuid!, $orderUrlHash: String) {
  PayOrder(orderUuid: $orderUuid, orderUrlHash: $orderUrlHash) {
    goPayCreatePaymentSetup {
      ...GoPayCreatePaymentSetupFragment
    }
  }
}
    ${GoPayCreatePaymentSetupFragment}`;

export function usePayOrderMutation() {
  return Urql.useMutation<TypePayOrderMutation, TypePayOrderMutationVariables>(PayOrderMutationDocument);
};