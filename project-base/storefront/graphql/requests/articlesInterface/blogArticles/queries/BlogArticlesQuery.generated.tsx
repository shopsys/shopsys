// @ts-nocheck
import * as Types from '../../../../types';

import { gql } from '@urql/core';
import { BlogArticleConnectionFragment } from '../fragments/BlogArticleConnectionFragment.generated';
import { ListedBlogArticleFragment } from '../fragments/ListedBlogArticleFragment.generated';
import { ImageFragment } from '../../../images/fragments/ImageFragment.generated';
import { SimpleBlogCategoryFragment } from '../../../blogCategories/fragments/SimpleBlogCategoryFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeBlogArticlesQueryVariables = Exact<{
  first?: number | null | undefined;
  onlyHomepageArticles?: boolean | null | undefined;
}>;


export type TypeBlogArticlesQuery = { blogArticles: { __typename: 'BlogArticleConnection', edges: Array<{ __typename: 'BlogArticleEdge', node: { __typename: 'BlogArticle', uuid: string, name: string, link: string, publishDate: string | null, perex: string | null, readingTime: number, slug: string, mainImage: { __typename: 'Image', name: string | null, url: string } | null, blogCategories: Array<{ __typename: 'BlogCategory', uuid: string, name: string, link: string, parent: { name: string } | null }> } | null } | null> | null } };


export const BlogArticlesQueryDocument = gql`
    query BlogArticlesQuery($first: Int, $onlyHomepageArticles: Boolean) @redisCache(ttl: 3600) {
  blogArticles(first: $first, onlyHomepageArticles: $onlyHomepageArticles) {
    ...BlogArticleConnectionFragment
  }
}
    ${BlogArticleConnectionFragment}
${ListedBlogArticleFragment}
${ImageFragment}
${SimpleBlogCategoryFragment}`;

export function useBlogArticlesQuery(options?: Omit<Urql.UseQueryArgs<TypeBlogArticlesQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeBlogArticlesQuery, TypeBlogArticlesQueryVariables>({ query: BlogArticlesQueryDocument, ...options });
};