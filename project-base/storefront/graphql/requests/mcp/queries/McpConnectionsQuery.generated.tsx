// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import * as Types from '../../../types';

import gql from 'graphql-tag';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type TypeMcpConnectionsQueryVariables = Exact<{ [key: string]: never; }>;


export type TypeMcpConnectionsQuery = { mcpConnections: Array<{ uuid: string, clientName: string, createdAt: string }> };


export const McpConnectionsQueryDocument = gql`
    query McpConnectionsQuery {
  mcpConnections {
    uuid
    clientName
    createdAt
  }
}
    `;

export function useMcpConnectionsQuery(options?: Omit<Urql.UseQueryArgs<TypeMcpConnectionsQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeMcpConnectionsQuery, TypeMcpConnectionsQueryVariables>({ query: McpConnectionsQueryDocument, ...options });
};