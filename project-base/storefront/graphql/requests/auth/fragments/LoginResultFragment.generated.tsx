// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import * as Types from '../../../types';

import { gql } from '@urql/core';
import { TokenFragments } from './TokensFragment.generated';
export type TypeLoginResultFragment = { showCartMergeInfo: boolean, tokens: { accessToken: string, refreshToken: string } };

export const LoginResultFragment = gql`
    fragment LoginResultFragment on LoginResult {
  tokens {
    ...TokenFragments
  }
  showCartMergeInfo
}
    ${TokenFragments}`;