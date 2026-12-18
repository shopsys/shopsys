// @ts-nocheck
import * as Types from '../../../types';

import gql from 'graphql-tag';
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeHreflangLinksFragment = { hreflang: string, href: string };

export const HreflangLinksFragment = gql`
    fragment HreflangLinksFragment on HreflangLink {
  hreflang
  href
}
    `;