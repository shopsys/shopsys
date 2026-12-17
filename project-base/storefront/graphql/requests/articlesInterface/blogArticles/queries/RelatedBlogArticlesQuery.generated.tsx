// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import * as Types from '../../../../types';

import gql from 'graphql-tag';
import { ListedBlogArticleFragment } from '../fragments/ListedBlogArticleFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type TypeRelatedBlogArticlesQueryVariables = Exact<{
  uuid: string;
}>;


export type TypeRelatedBlogArticlesQuery = { blogArticle: { relatedBlogArticles: Array<{ __typename: 'BlogArticle', uuid: string, name: string, link: string, publishDate: string | null, perex: string | null, readingTime: number, slug: string, mainImage: { __typename: 'Image', name: string | null, url: string } | null, blogCategories: Array<{ __typename: 'BlogCategory', uuid: string, name: string, link: string, parent: { name: string } | null }> }> } | null };


export const RelatedBlogArticlesQueryDocument = gql`
    query RelatedBlogArticlesQuery($uuid: Uuid!) {
  blogArticle(uuid: $uuid) {
    relatedBlogArticles {
      ...ListedBlogArticleFragment
    }
  }
}
    ${ListedBlogArticleFragment}`;

export function useRelatedBlogArticlesQuery(options: Omit<Urql.UseQueryArgs<TypeRelatedBlogArticlesQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeRelatedBlogArticlesQuery, TypeRelatedBlogArticlesQueryVariables>({ query: RelatedBlogArticlesQueryDocument, ...options });
};