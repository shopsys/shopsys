// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { LoginResultFragment } from '../fragments/LoginResultFragment.generated';
import { TokenFragments } from '../fragments/TokensFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeLoginMutationVariables = Exact<{
  email: string;
  password: string;
  previousCartUuid?: string | null | undefined;
  productListsUuids: Array<string> | string;
  shouldOverwriteCustomerUserCart?: boolean | null | undefined;
}>;


export type TypeLoginMutation = { Login: { showCartMergeInfo: boolean, tokens: { accessToken: string, refreshToken: string } } };


export const LoginMutationDocument = gql`
    mutation LoginMutation($email: String!, $password: Password!, $previousCartUuid: Uuid, $productListsUuids: [Uuid!]!, $shouldOverwriteCustomerUserCart: Boolean = false) {
  Login(
    input: {
      email: $email
      password: $password
      cartUuid: $previousCartUuid
      productListsUuids: $productListsUuids
      shouldOverwriteCustomerUserCart: $shouldOverwriteCustomerUserCart
    }
  ) {
    ...LoginResultFragment
  }
}
    ${LoginResultFragment}
${TokenFragments}`;

export function useLoginMutation() {
  return Urql.useMutation<TypeLoginMutation, TypeLoginMutationVariables>(LoginMutationDocument);
};