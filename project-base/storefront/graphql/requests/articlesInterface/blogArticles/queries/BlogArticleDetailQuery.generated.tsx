// @ts-nocheck
import * as Types from '../../../../types';

import { gql } from '@urql/core';
import { BlogArticleDetailFragment } from '../fragments/BlogArticleDetailFragment.generated';
import { ImageFragment } from '../../../images/fragments/ImageFragment.generated';
import { BreadcrumbFragment } from '../../../breadcrumbs/fragments/BreadcrumbFragment.generated';
import { SeoAttributesFragment } from '../../../seo/fragments/SeoAttributesFragment.generated';
import { HreflangLinksFragment } from '../../../hreflangLinks/fragments/HreflangLinksFragment.generated';
import { SimpleBlogCategoryFragment } from '../../../blogCategories/fragments/SimpleBlogCategoryFragment.generated';
import { BlogArticleAuthorFragment } from '../fragments/BlogArticleAuthorFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeBlogArticleDetailQueryVariables = Exact<{
  urlSlug?: string | null | undefined;
}>;


export type TypeBlogArticleDetailQuery = { blogArticle: { __typename: 'BlogArticle', id: number, uuid: string, name: string, slug: string, link: string, perex: string | null, readingTime: number, text: string | null, modifiedAt: string | null, publishDate: string | null, status: string, mainBlogCategoryUuid: string, mainImage: { __typename: 'Image', name: string | null, url: string } | null, breadcrumb: Array<{ __typename: 'Link', name: string, slug: string }>, seo: { __typename: 'SeoAttributes', title: string | null, metaDescription: string | null, h1: string | null, metaRobots: string | null, canonicalUrl: string | null }, hreflangLinks: Array<{ hreflang: string, href: string }>, blogCategories: Array<{ __typename: 'BlogCategory', uuid: string, name: string, link: string, parent: { name: string } | null }>, author: { __typename: 'BlogArticleAuthor', uuid: string, name: string, jobTitle: string | null, description: string | null, mainImage: { __typename: 'Image', name: string | null, url: string } | null } | null } | null };


export const BlogArticleDetailQueryDocument = gql`
    query BlogArticleDetailQuery($urlSlug: String) @friendlyUrl {
  blogArticle(urlSlug: $urlSlug) {
    ...BlogArticleDetailFragment
  }
}
    ${BlogArticleDetailFragment}
${ImageFragment}
${BreadcrumbFragment}
${SeoAttributesFragment}
${HreflangLinksFragment}
${SimpleBlogCategoryFragment}
${BlogArticleAuthorFragment}`;

export function useBlogArticleDetailQuery(options?: Omit<Urql.UseQueryArgs<TypeBlogArticleDetailQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeBlogArticleDetailQuery, TypeBlogArticleDetailQueryVariables>({ query: BlogArticleDetailQueryDocument, ...options });
};