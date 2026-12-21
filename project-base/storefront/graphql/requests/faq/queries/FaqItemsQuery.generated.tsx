// @ts-nocheck
import * as Types from '../../../types';

import gql from 'graphql-tag';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeFaqItemsQueryVariables = Exact<{
  first: number;
  after?: string | null | undefined;
}>;


export type TypeFaqItemsQuery = { faqItems: { totalCount: number, edges: Array<{ node: { uuid: string, question: string, answer: string } | null } | null> | null } };


export const FaqItemsQueryDocument = gql`
    query FaqItemsQuery($first: Int!, $after: String) {
  faqItems(first: $first, after: $after) {
    edges {
      node {
        uuid
        question
        answer
      }
    }
    totalCount
  }
}
    `;

export function useFaqItemsQuery(options: Omit<Urql.UseQueryArgs<TypeFaqItemsQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeFaqItemsQuery, TypeFaqItemsQueryVariables>({ query: FaqItemsQueryDocument, ...options });
};