// @ts-nocheck
import * as Types from '../../../types';

import gql from 'graphql-tag';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeRevokeMcpConnectionMutationVariables = Exact<{
  uuid: string;
}>;


export type TypeRevokeMcpConnectionMutation = { RevokeMcpConnection: boolean };


export const RevokeMcpConnectionMutationDocument = gql`
    mutation RevokeMcpConnectionMutation($uuid: Uuid!) {
  RevokeMcpConnection(input: { uuid: $uuid })
}
    `;

export function useRevokeMcpConnectionMutation() {
  return Urql.useMutation<TypeRevokeMcpConnectionMutation, TypeRevokeMcpConnectionMutationVariables>(RevokeMcpConnectionMutationDocument);
};