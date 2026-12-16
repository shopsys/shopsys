// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeProductReviewFragment = { __typename: 'ProductReview', uuid: string, productName: string, reviewerName: string | null, rating: number, text: string | null, createdAt: string, isVerifiedPurchase: boolean, responseText: string | null, responseCreatedAt: string | null, product: { fullName: string } | null, images: Array<{ __typename: 'Image', name: string | null, url: string }> };

export const ProductReviewFragment = gql`
    fragment ProductReviewFragment on ProductReview {
  __typename
  uuid
  productName
  product {
    fullName
  }
  reviewerName
  rating
  text
  createdAt
  isVerifiedPurchase
  responseText
  responseCreatedAt
  images {
    ...ImageFragment
  }
}
    `;