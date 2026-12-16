// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { ArticleDetailFragment } from '../../articlesInterface/articles/fragments/ArticleDetailFragment.generated';
import { ImageFragment } from '../../images/fragments/ImageFragment.generated';
import { BreadcrumbFragment } from '../../breadcrumbs/fragments/BreadcrumbFragment.generated';
import { SeoAttributesFragment } from '../../seo/fragments/SeoAttributesFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeArticleDetailQueryVariables = Exact<{
  urlSlug?: string | null | undefined;
}>;


export type TypeArticleDetailQuery = { article:
    | { __typename: 'ArticleSite', uuid: string, slug: string, placement: string, text: string | null, modifiedAt: string | null, publishDate: string | null, createdAt: string, articleName: string, mainImage: { __typename: 'Image', name: string | null, url: string } | null, breadcrumb: Array<{ __typename: 'Link', name: string, slug: string }>, seo: { __typename: 'SeoAttributes', title: string | null, metaDescription: string | null, h1: string | null, metaRobots: string | null, canonicalUrl: string | null } }
    | Record<PropertyKey, never>
   | null };


export const ArticleDetailQueryDocument = gql`
    query ArticleDetailQuery($urlSlug: String) @friendlyUrl {
  article(urlSlug: $urlSlug) {
    ...ArticleDetailFragment
  }
}
    ${ArticleDetailFragment}
${ImageFragment}
${BreadcrumbFragment}
${SeoAttributesFragment}`;

export function useArticleDetailQuery(options?: Omit<Urql.UseQueryArgs<TypeArticleDetailQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeArticleDetailQuery, TypeArticleDetailQueryVariables>({ query: ArticleDetailQueryDocument, ...options });
};