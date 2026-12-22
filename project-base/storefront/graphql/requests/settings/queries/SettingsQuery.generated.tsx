// @ts-nocheck
import * as Types from '../../../types';

import gql from 'graphql-tag';
import { ImageFragment } from '../../images/fragments/ImageFragment.generated';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** One of the possible methods of the customer user login */
export type TypeLoginTypeEnum =
  | 'admin'
  | 'facebook'
  | 'google'
  | 'seznam'
  | 'web';

/** Social network of a link to the e-shop profile, or a custom link */
export type TypeSocialNetworkTypeEnum =
  | 'bluesky'
  | 'custom'
  | 'facebook'
  | 'instagram'
  | 'linkedin'
  | 'pinterest'
  | 'telegram'
  | 'threads'
  | 'tiktok'
  | 'whatsapp'
  | 'x'
  | 'youtube';

export type TypeSettingsQueryVariables = Exact<{ [key: string]: never; }>;


export type TypeSettingsQuery = { settings: { contactFormMainText: string | null, emailTransportDescription: string | null, displayTimezone: string, heurekaEnabled: boolean, productReviewsEnabled: boolean, privacyPolicyArticleUrl: string | null, productReviewPolicyArticleUrl: string | null, productReviewMinimalAverageRatingForListing: number | null, termsAndConditionsArticleUrl: string | null, userConsentPolicyArticleUrl: string | null, socialNetworkLoginConfig: Array<Types.TypeLoginTypeEnum>, cspHeader: string, defaultPricingGroupId: number, pricing: { __typename: 'PricingSetting', defaultCurrencyCode: string, minimumFractionDigits: number }, seo: { __typename: 'SeoSetting', alternativeDomainIds: Array<number>, titleAddOn: string | null, organization: { name: string | null, companyTaxNumber: string | null, companyVatNumber: string | null, companyNumber: string | null, description: string | null, street: string | null, city: string | null, postcode: string | null, country: string | null, socialNetworkUrls: Array<string>, logo: { __typename: 'Image', name: string | null, url: string } | null } }, mainBlogCategoryData: { mainBlogCategoryName: string | null, mainBlogCategoryUrl: string | null, mainBlogCategoryMainImage: { url: string } | null }, socialNetworkLinks: Array<{ type: Types.TypeSocialNetworkTypeEnum, name: string, url: string }> } | null };


export const SettingsQueryDocument = gql`
    query SettingsQuery @redisCache(ttl: 3600) {
  settings {
    pricing {
      __typename
      defaultCurrencyCode
      minimumFractionDigits
    }
    seo {
      alternativeDomainIds
      __typename
      organization {
        name
        companyTaxNumber
        companyVatNumber
        companyNumber
        description
        street
        city
        postcode
        country
        logo {
          ...ImageFragment
        }
        socialNetworkUrls
      }
      titleAddOn
    }
    contactFormMainText
    emailTransportDescription
    displayTimezone
    heurekaEnabled
    productReviewsEnabled
    mainBlogCategoryData {
      mainBlogCategoryName
      mainBlogCategoryUrl
      mainBlogCategoryMainImage {
        url
      }
    }
    privacyPolicyArticleUrl
    productReviewPolicyArticleUrl
    productReviewMinimalAverageRatingForListing
    termsAndConditionsArticleUrl
    userConsentPolicyArticleUrl
    socialNetworkLinks {
      type
      name
      url
    }
    socialNetworkLoginConfig
    cspHeader
    defaultPricingGroupId
  }
}
    ${ImageFragment}`;

export function useSettingsQuery(options?: Omit<Urql.UseQueryArgs<TypeSettingsQueryVariables>, 'query'>) {
  return Urql.useQuery<TypeSettingsQuery, TypeSettingsQueryVariables>({ query: SettingsQueryDocument, ...options });
};