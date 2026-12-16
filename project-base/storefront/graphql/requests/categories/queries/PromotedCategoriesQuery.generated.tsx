// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { ListedCategoryFragment } from '../fragments/ListedCategoryFragment.generated';
import { ImageFragment } from '../../images/fragments/ImageFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypePromotedCategoriesQueryVariables = Exact<{ [key: string]: never; }>;


export type TypePromotedCategoriesQuery = { promotedCategories: Array<{ __typename: 'Category', uuid: string, name: string, slug: string, mainImage: { __typename: 'Image', name: string | null, url: string } | null }> };


export const PromotedCategoriesQueryDocument = gql`
    query PromotedCategoriesQuery @redisCache(ttl: 3600) {
  promotedCategories {
    ...ListedCategoryFragment
  }
}
    ${ListedCategoryFragment}
${ImageFragment}`;

export function usePromotedCategoriesQuery(options?: Omit<Urql.UseQueryArgs<TypePromotedCategoriesQueryVariables>, 'query'>) {
  return Urql.useQuery<TypePromotedCategoriesQuery, TypePromotedCategoriesQueryVariables>({ query: PromotedCategoriesQueryDocument, ...options });
};