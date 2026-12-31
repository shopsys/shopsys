// @ts-nocheck
import * as Types from '../../../../types';

import { gql } from '@urql/core';
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeListedBlogArticleFragment = { __typename: 'BlogArticle', uuid: string, name: string, link: string, publishDate: string | null, perex: string | null, readingTime: number, slug: string, mainImage: { __typename: 'Image', name: string | null, url: string } | null, blogCategories: Array<{ __typename: 'BlogCategory', uuid: string, name: string, link: string, parent: { name: string } | null }> };

export const ListedBlogArticleFragment = gql`
    fragment ListedBlogArticleFragment on BlogArticle {
  __typename
  uuid
  name
  link
  mainImage {
    ...ImageFragment
  }
  publishDate
  perex
  readingTime
  slug
  blogCategories {
    ...SimpleBlogCategoryFragment
  }
}
    `;