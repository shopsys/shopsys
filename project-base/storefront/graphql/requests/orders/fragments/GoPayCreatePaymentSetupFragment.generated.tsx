// @ts-nocheck
import * as Types from '../../../types';

import { gql } from '@urql/core';
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TypeGoPayCreatePaymentSetupFragment = { gatewayUrl: string, goPayId: string, embedJs: string };

export const GoPayCreatePaymentSetupFragment = gql`
    fragment GoPayCreatePaymentSetupFragment on GoPayCreatePaymentSetup {
  gatewayUrl
  goPayId
  embedJs
}
    `;