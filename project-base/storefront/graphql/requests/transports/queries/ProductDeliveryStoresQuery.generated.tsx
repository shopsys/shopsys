// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { ListedStoreFragment } from '../../stores/fragments/ListedStoreFragment.generated';
import { OpeningHoursFragment } from '../../stores/fragments/OpeningHoursFragment.generated';
import { CountryFragment } from '../../countries/fragments/CountryFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeCoordinates = {
  latitude: number;
  longitude: number;
};

/** Status of store opening */
export type TypeStoreOpeningStatusEnum =
  /** Store is currently closed */
  | 'CLOSED'
  /** Store will be closed soon */
  | 'CLOSED_SOON'
  /** Store is currently opened */
  | 'OPEN'
  /** Store will be opened soon */
  | 'OPEN_SOON';

export type TypeProductDeliveryStoresQueryVariables = Exact<{
  productUuid: string;
  transportUuid: string;
  searchText?: string | null | undefined;
  coordinates?: Types.TypeCoordinates | null | undefined;
  first?: number | null | undefined;
  after?: string | null | undefined;
}>;


export type TypeProductDeliveryStoresQuery = { productDeliveryStores: { __typename: 'ProductDeliveryStoreConnection', searchCoordinates: { latitude: number, longitude: number } | null, pageInfo: { hasNextPage: boolean, endCursor: string | null }, edges: Array<{ __typename: 'ProductDeliveryStoreEdge', node: { __typename: 'ProductDeliveryStore', expectedDeliveryDate: string | null, store: { __typename: 'Store', slug: string, name: string, description: string | null, latitude: string | null, longitude: string | null, street: string, postcode: string, city: string, distance: number | null, email: string | null, phone: string | null, specialMessage: string | null, identifier: string, openingHours: { status: Types.TypeStoreOpeningStatusEnum, dayOfWeek: number, openingHoursOfDays: Array<{ date: string, dayOfWeek: number, openingHoursRanges: Array<{ openingTime: string, closingTime: string }> }> }, country: { __typename: 'Country', name: string, code: string } } } | null } | null> | null } };


export const ProductDeliveryStoresQueryDocument = gql`
    query ProductDeliveryStoresQuery($productUuid: Uuid!, $transportUuid: Uuid!, $searchText: String = null, $coordinates: Coordinates = null, $first: Int, $after: String) {
  productDeliveryStores(
    productUuid: $productUuid
    transportUuid: $transportUuid
    searchText: $searchText
    coordinates: $coordinates
    first: $first
    after: $after
  ) {
    __typename
    searchCoordinates {
      latitude
      longitude
    }
    pageInfo {
      hasNextPage
      endCursor
    }
    edges {
      __typename
      node {
        __typename
        store {
          ...ListedStoreFragment
        }
        expectedDeliveryDate
      }
    }
  }
}
    ${ListedStoreFragment}
${OpeningHoursFragment}
${CountryFragment}`;

export function useProductDeliveryStoresQuery(options: Omit<Urql.UseQueryArgs<TypeProductDeliveryStoresQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeProductDeliveryStoresQuery, TypeProductDeliveryStoresQueryVariables>({ query: ProductDeliveryStoresQueryDocument, ...options });
};