// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { ProductFilterOptionsFragment } from '../../productFilterOptions/fragments/ProductFilterOptionsFragment.generated';
/** One of possible ordering modes for product */
export type TypeProductOrderingModeEnum =
  /** Order by name ascending */
  | 'NAME_ASC'
  /** Order by name descending */
  | 'NAME_DESC'
  /** Order by the position in the product list */
  | 'POSITION'
  /** Order by price ascending */
  | 'PRICE_ASC'
  /** Order by price descending */
  | 'PRICE_DESC'
  /** Order by priority */
  | 'PRIORITY'
  /** Order by relevance */
  | 'RELEVANCE';

export type TypeListedProductConnectionPreviewFragment = { __typename: 'ProductConnection', orderingMode: Types.TypeProductOrderingModeEnum, defaultOrderingMode: Types.TypeProductOrderingModeEnum | null, totalCount: number, productFilterOptions: { __typename: 'ProductFilterOptions', visibleFilterParametersCount: number, minimalPrice: string, maximalPrice: string, inStock: number, brands: Array<{ __typename: 'BrandFilterOption', count: number, isAbsolute: boolean, brand: { __typename: 'Brand', uuid: string, name: string } }> | null, flags: Array<{ __typename: 'FlagFilterOption', count: number, isAbsolute: boolean, isSelected: boolean, flag: { __typename: 'Flag', uuid: string, name: string, rgbColor: string } }> | null, parameters: Array<
      | { __typename: 'ParameterCheckboxFilterOption', name: string, uuid: string, isCollapsed: boolean, explanation: string | null, values: Array<{ __typename: 'ParameterValueFilterOption', uuid: string, text: string, count: number, isAbsolute: boolean, isSelected: boolean }>, unit: { __typename: 'Unit', name: string } | null }
      | { __typename: 'ParameterColorFilterOption', name: string, uuid: string, isCollapsed: boolean, explanation: string | null, values: Array<{ __typename: 'ParameterValueColorFilterOption', uuid: string, text: string, count: number, isAbsolute: boolean, rgbHex: string | null, isSelected: boolean, colorIcon: { url: string } | null }>, unit: { __typename: 'Unit', name: string } | null }
      | { __typename: 'ParameterSliderFilterOption', singleValueCount: number | null, name: string, uuid: string, minimalValue: number, maximalValue: number, isCollapsed: boolean, selectedValue: number | null, isSelectable: boolean, explanation: string | null, unit: { __typename: 'Unit', name: string } | null }
    > | null } };

export const ListedProductConnectionPreviewFragment = gql`
    fragment ListedProductConnectionPreviewFragment on ProductConnection {
  __typename
  orderingMode
  defaultOrderingMode
  productFilterOptions {
    ...ProductFilterOptionsFragment
  }
  totalCount
}
    ${ProductFilterOptionsFragment}`;