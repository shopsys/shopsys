// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { FlagDetailFragment } from '../fragments/FlagDetailFragment.generated';
import { BreadcrumbFragment } from '../../breadcrumbs/fragments/BreadcrumbFragment.generated';
import { SeoAttributesFragment } from '../../seo/fragments/SeoAttributesFragment.generated';
import { ListedProductConnectionPreviewFragment } from '../../products/fragments/ListedProductConnectionPreviewFragment.generated';
import { ProductFilterOptionsFragment } from '../../productFilterOptions/fragments/ProductFilterOptionsFragment.generated';
import { SimpleFlagFragment } from '../fragments/SimpleFlagFragment.generated';
import { HreflangLinksFragment } from '../../hreflangLinks/fragments/HreflangLinksFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** Represents a parameter filter */
export type TypeParameterFilter = {
  /** The parameter maximal value (for parameters with "slider" type) */
  maximalValue?: number | null | undefined;
  /** The parameter minimal value (for parameters with "slider" type) */
  minimalValue?: number | null | undefined;
  /** Uuid of filtered parameter */
  parameter: string;
  /** Array of uuids representing parameter values to be filtered by */
  values: Array<string>;
};

/** Represents a product filter */
export type TypeProductFilter = {
  /** Array of uuids of brands filter */
  brands?: Array<string> | null | undefined;
  /** Array of uuids of flags filter */
  flags?: Array<string> | null | undefined;
  /** Maximal price filter */
  maximalPrice?: string | null | undefined;
  /** Minimal price filter */
  minimalPrice?: string | null | undefined;
  /** Only in stock filter */
  onlyInStock?: boolean | null | undefined;
  /** Parameter filter */
  parameters?: Array<TypeParameterFilter> | null | undefined;
};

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

export type TypeFlagDetailQueryVariables = Exact<{
  urlSlug?: string | null | undefined;
  orderingMode?: Types.TypeProductOrderingModeEnum | null | undefined;
  filter?: Types.TypeProductFilter | null | undefined;
}>;


export type TypeFlagDetailQuery = { flag: { __typename: 'Flag', uuid: string, slug: string, name: string, breadcrumb: Array<{ __typename: 'Link', name: string, slug: string }>, seo: { __typename: 'SeoAttributes', title: string | null, metaDescription: string | null, h1: string | null, metaRobots: string | null, canonicalUrl: string | null }, products: { __typename: 'ProductConnection', orderingMode: Types.TypeProductOrderingModeEnum, defaultOrderingMode: Types.TypeProductOrderingModeEnum | null, totalCount: number, productFilterOptions: { __typename: 'ProductFilterOptions', visibleFilterParametersCount: number, minimalPrice: string, maximalPrice: string, inStock: number, brands: Array<{ __typename: 'BrandFilterOption', count: number, isAbsolute: boolean, brand: { __typename: 'Brand', uuid: string, name: string } }> | null, flags: Array<{ __typename: 'FlagFilterOption', count: number, isAbsolute: boolean, isSelected: boolean, flag: { __typename: 'Flag', uuid: string, name: string, rgbColor: string } }> | null, parameters: Array<
          | { __typename: 'ParameterCheckboxFilterOption', name: string, uuid: string, isCollapsed: boolean, explanation: string | null, values: Array<{ __typename: 'ParameterValueFilterOption', uuid: string, text: string, count: number, isAbsolute: boolean, isSelected: boolean }>, unit: { __typename: 'Unit', name: string } | null }
          | { __typename: 'ParameterColorFilterOption', name: string, uuid: string, isCollapsed: boolean, explanation: string | null, values: Array<{ __typename: 'ParameterValueColorFilterOption', uuid: string, text: string, count: number, isAbsolute: boolean, rgbHex: string | null, isSelected: boolean, colorIcon: { url: string } | null }>, unit: { __typename: 'Unit', name: string } | null }
          | { __typename: 'ParameterSliderFilterOption', singleValueCount: number | null, name: string, uuid: string, minimalValue: number, maximalValue: number, isCollapsed: boolean, selectedValue: number | null, isSelectable: boolean, explanation: string | null, unit: { __typename: 'Unit', name: string } | null }
        > | null } }, hreflangLinks: Array<{ hreflang: string, href: string }> } | null };


export const FlagDetailQueryDocument = gql`
    query FlagDetailQuery($urlSlug: String, $orderingMode: ProductOrderingModeEnum, $filter: ProductFilter) @friendlyUrl {
  flag(urlSlug: $urlSlug) {
    ...FlagDetailFragment
  }
}
    ${FlagDetailFragment}
${BreadcrumbFragment}
${SeoAttributesFragment}
${ListedProductConnectionPreviewFragment}
${ProductFilterOptionsFragment}
${SimpleFlagFragment}
${HreflangLinksFragment}`;

export function useFlagDetailQuery(options?: Omit<Urql.UseQueryArgs<TypeFlagDetailQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeFlagDetailQuery, TypeFlagDetailQueryVariables>({ query: FlagDetailQueryDocument, ...options });
};