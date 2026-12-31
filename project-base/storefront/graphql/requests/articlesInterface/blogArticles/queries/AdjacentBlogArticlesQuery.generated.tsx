// @ts-nocheck
import * as Types from '../../../../types';

import { gql } from '@urql/core';
import { ListedBlogArticleFragment } from '../fragments/ListedBlogArticleFragment.generated';
import { ImageFragment } from '../../../images/fragments/ImageFragment.generated';
import { SimpleBlogCategoryFragment } from '../../../blogCategories/fragments/SimpleBlogCategoryFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeAdjacentBlogArticlesQueryVariables = Exact<{
  uuid: string;
}>;


export type TypeAdjacentBlogArticlesQuery = { blogArticle: { previousBlogArticle: { __typename: 'BlogArticle', uuid: string, name: string, link: string, publishDate: string | null, perex: string | null, readingTime: number, slug: string, mainImage: { __typename: 'Image', name: string | null, url: string } | null, blogCategories: Array<{ __typename: 'BlogCategory', uuid: string, name: string, link: string, parent: { name: string } | null }> } | null, nextBlogArticle: { __typename: 'BlogArticle', uuid: string, name: string, link: string, publishDate: string | null, perex: string | null, readingTime: number, slug: string, mainImage: { __typename: 'Image', name: string | null, url: string } | null, blogCategories: Array<{ __typename: 'BlogCategory', uuid: string, name: string, link: string, parent: { name: string } | null }> } | null } | null };


export const AdjacentBlogArticlesQueryDocument = gql`
    query AdjacentBlogArticlesQuery($uuid: Uuid!) {
  blogArticle(uuid: $uuid) {
    previousBlogArticle {
      ...ListedBlogArticleFragment
    }
    nextBlogArticle {
      ...ListedBlogArticleFragment
    }
  }
}
    ${ListedBlogArticleFragment}
${ImageFragment}
${SimpleBlogCategoryFragment}`;

export function useAdjacentBlogArticlesQuery(options: Omit<Urql.UseQueryArgs<TypeAdjacentBlogArticlesQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeAdjacentBlogArticlesQuery, TypeAdjacentBlogArticlesQueryVariables>({ query: AdjacentBlogArticlesQueryDocument, ...options });
};