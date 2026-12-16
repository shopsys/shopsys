// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { SeoAttributesFragment } from '../../seo/fragments/SeoAttributesFragment.generated';
import { ImageFragment } from '../../images/fragments/ImageFragment.generated';
import { HreflangLinksFragment } from '../../hreflangLinks/fragments/HreflangLinksFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeSeoPageQueryVariables = Exact<{
  pageSlug: string;
}>;


export type TypeSeoPageQuery = { seoPage: { __typename: 'SeoPage', ogTitle: string | null, ogDescription: string | null, seo: { __typename: 'SeoAttributes', title: string | null, metaDescription: string | null, h1: string | null, metaRobots: string | null, canonicalUrl: string | null }, ogImage: { __typename: 'Image', name: string | null, url: string } | null, hreflangLinks: Array<{ hreflang: string, href: string }> } | null };


export const SeoPageQueryDocument = gql`
    query SeoPageQuery($pageSlug: String!) @redisCache(ttl: 3600) {
  seoPage(pageSlug: $pageSlug) {
    __typename
    seo {
      ...SeoAttributesFragment
    }
    ogTitle
    ogDescription
    ogImage {
      ...ImageFragment
    }
    hreflangLinks {
      ...HreflangLinksFragment
    }
  }
}
    ${SeoAttributesFragment}
${ImageFragment}
${HreflangLinksFragment}`;

export function useSeoPageQuery(options: Omit<Urql.UseQueryArgs<TypeSeoPageQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeSeoPageQuery, TypeSeoPageQueryVariables>({ query: SeoPageQueryDocument, ...options });
};