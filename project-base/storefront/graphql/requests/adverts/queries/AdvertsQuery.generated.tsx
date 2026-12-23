// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { AdvertsFragment } from '../fragments/AdvertsFragment.generated';
import { ImageFragment } from '../../images/fragments/ImageFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeAdvertsQueryVariables = Exact<{
  categoryUuid?: string | null | undefined;
  positionNames?: Array<string> | string | null | undefined;
}>;


export type TypeAdvertsQuery = { adverts: Array<
    | { __typename: 'AdvertCode', code: string, uuid: string, name: string, positionName: string }
    | { __typename: 'AdvertImage', link: string | null, uuid: string, name: string, positionName: string, mainImage: { __typename: 'Image', name: string | null, url: string } | null, mainImageMobile: { __typename: 'Image', name: string | null, url: string } | null }
  > };


export const AdvertsQueryDocument = gql`
    query AdvertsQuery($categoryUuid: Uuid, $positionNames: [String!]) @redisCache(ttl: 3600) {
  adverts(categoryUuid: $categoryUuid, positionNames: $positionNames) {
    ...AdvertsFragment
  }
}
    ${AdvertsFragment}
${ImageFragment}`;

export function useAdvertsQuery(options?: Omit<Urql.UseQueryArgs<TypeAdvertsQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeAdvertsQuery, TypeAdvertsQueryVariables>({ query: AdvertsQueryDocument, ...options });
};