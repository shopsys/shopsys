// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import * as Types from '../../../types';

import gql from 'graphql-tag';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type TypeFaqItemsQueryVariables = Exact<{ [key: string]: never; }>;


export type TypeFaqItemsQuery = { faqItems: Array<{ id: number, question: string, answer: string }> };


export const FaqItemsQueryDocument = gql`
    query FaqItemsQuery {
  faqItems {
    id
    question
    answer
  }
}
    `;

export function useFaqItemsQuery(options?: Omit<Urql.UseQueryArgs<TypeFaqItemsQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeFaqItemsQuery, TypeFaqItemsQueryVariables>({ query: FaqItemsQueryDocument, ...options });
};