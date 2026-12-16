// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { SimpleFlagFragment } from '../../flags/fragments/SimpleFlagFragment.generated';
export type TypeProductFilterOptionsFragment = { __typename: 'ProductFilterOptions', visibleFilterParametersCount: number, minimalPrice: string, maximalPrice: string, inStock: number, brands: Array<{ __typename: 'BrandFilterOption', count: number, isAbsolute: boolean, brand: { __typename: 'Brand', uuid: string, name: string } }> | null, flags: Array<{ __typename: 'FlagFilterOption', count: number, isAbsolute: boolean, isSelected: boolean, flag: { __typename: 'Flag', uuid: string, name: string, rgbColor: string } }> | null, parameters: Array<
    | { __typename: 'ParameterCheckboxFilterOption', name: string, uuid: string, isCollapsed: boolean, explanation: string | null, values: Array<{ __typename: 'ParameterValueFilterOption', uuid: string, text: string, count: number, isAbsolute: boolean, isSelected: boolean }>, unit: { __typename: 'Unit', name: string } | null }
    | { __typename: 'ParameterColorFilterOption', name: string, uuid: string, isCollapsed: boolean, explanation: string | null, values: Array<{ __typename: 'ParameterValueColorFilterOption', uuid: string, text: string, count: number, isAbsolute: boolean, rgbHex: string | null, isSelected: boolean, colorIcon: { url: string } | null }>, unit: { __typename: 'Unit', name: string } | null }
    | { __typename: 'ParameterSliderFilterOption', singleValueCount: number | null, name: string, uuid: string, minimalValue: number, maximalValue: number, isCollapsed: boolean, selectedValue: number | null, isSelectable: boolean, explanation: string | null, unit: { __typename: 'Unit', name: string } | null }
  > | null };

export const ProductFilterOptionsFragment = gql`
    fragment ProductFilterOptionsFragment on ProductFilterOptions {
  __typename
  visibleFilterParametersCount
  minimalPrice
  maximalPrice
  brands {
    __typename
    count
    isAbsolute
    brand {
      __typename
      uuid
      name
    }
  }
  inStock
  flags {
    __typename
    count
    isAbsolute
    flag {
      ...SimpleFlagFragment
    }
    isSelected
  }
  parameters {
    explanation
    ... on ParameterCheckboxFilterOption {
      name
      uuid
      __typename
      values {
        __typename
        uuid
        text
        count
        isAbsolute
        isSelected
      }
      unit {
        __typename
        name
      }
      isCollapsed
    }
    ... on ParameterColorFilterOption {
      name
      uuid
      __typename
      values {
        __typename
        uuid
        text
        count
        isAbsolute
        rgbHex
        isSelected
        colorIcon {
          url
        }
      }
      unit {
        __typename
        name
      }
      isCollapsed
    }
    ... on ParameterSliderFilterOption {
      singleValueCount
      name
      uuid
      __typename
      minimalValue
      maximalValue
      unit {
        __typename
        name
      }
      isCollapsed
      selectedValue
      isSelectable
    }
  }
}
    ${SimpleFlagFragment}`;