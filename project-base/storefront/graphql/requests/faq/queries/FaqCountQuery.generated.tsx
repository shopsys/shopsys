// @ts-nocheck
import * as Types from '../../../types';

import gql from 'graphql-tag';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeFaqCountQueryVariables = Exact<{ [key: string]: never; }>;


export type TypeFaqCountQuery = { faqItems: { totalCount: number } };


export const FaqCountQueryDocument = gql`
    query FaqCountQuery @redisCache(ttl: 3600) {
  faqItems(first: 0) {
    totalCount
  }
}
    `;

export function useFaqCountQuery(options?: Omit<Urql.UseQueryArgs<TypeFaqCountQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeFaqCountQuery, TypeFaqCountQueryVariables>({ query: FaqCountQueryDocument, ...options });
};