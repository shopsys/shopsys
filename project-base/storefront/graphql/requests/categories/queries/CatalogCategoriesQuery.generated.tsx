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
export type TypeCatalogCategoriesQueryVariables = Exact<{ [key: string]: never; }>;


export type TypeCatalogCategoriesQuery = { categories: Array<{ __typename: 'Category', uuid: string, name: string, slug: string, children: Array<{ __typename: 'Category', uuid: string, name: string, slug: string }>, mainImage: { __typename: 'Image', name: string | null, url: string } | null }> };


export const CatalogCategoriesQueryDocument = gql`
    query CatalogCategoriesQuery {
  categories {
    ...ListedCategoryFragment
    children {
      __typename
      uuid
      name
      slug
    }
  }
}
    ${ListedCategoryFragment}
${ImageFragment}`;

export function useCatalogCategoriesQuery(options?: Omit<Urql.UseQueryArgs<TypeCatalogCategoriesQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeCatalogCategoriesQuery, TypeCatalogCategoriesQueryVariables>({ query: CatalogCategoriesQueryDocument, ...options });
};