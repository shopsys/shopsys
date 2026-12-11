// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import * as Types from '../../../types';

import gql from 'graphql-tag';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type TypeMcpClientQueryVariables = Exact<{
  clientId: string;
  redirectUri: string;
}>;


export type TypeMcpClientQuery = { mcpClient: { name: string, redirectUri: string } | null };


export const McpClientQueryDocument = gql`
    query McpClientQuery($clientId: String!, $redirectUri: String!) {
  mcpClient(clientId: $clientId, redirectUri: $redirectUri) {
    name
    redirectUri
  }
}
    `;

export function useMcpClientQuery(options: Omit<Urql.UseQueryArgs<TypeMcpClientQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeMcpClientQuery, TypeMcpClientQueryVariables>({ query: McpClientQueryDocument, ...options });
};