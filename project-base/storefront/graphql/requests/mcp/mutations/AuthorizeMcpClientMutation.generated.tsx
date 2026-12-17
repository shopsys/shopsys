// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import * as Types from '../../../types';

import gql from 'graphql-tag';
import * as Urql from 'urql';
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type TypeAuthorizeMcpClientInput = {
  /** The client_id parameter of the authorization request */
  clientId: string;
  /** The code_challenge parameter of the authorization request */
  codeChallenge: string;
  /** The code_challenge_method parameter of the authorization request */
  codeChallengeMethod: string;
  /** The redirect_uri parameter of the authorization request */
  redirectUri: string;
  /** The response_type parameter of the authorization request */
  responseType: string;
  /** The state parameter of the authorization request */
  state?: string | null | undefined;
};

export type TypeAuthorizeMcpClientMutationVariables = Exact<{
  input: Types.TypeAuthorizeMcpClientInput;
}>;


export type TypeAuthorizeMcpClientMutation = { AuthorizeMcpClient: string };


export const AuthorizeMcpClientMutationDocument = gql`
    mutation AuthorizeMcpClientMutation($input: AuthorizeMcpClientInput!) {
  AuthorizeMcpClient(input: $input)
}
    `;

export function useAuthorizeMcpClientMutation() {
  return Urql.useMutation<TypeAuthorizeMcpClientMutation, TypeAuthorizeMcpClientMutationVariables>(AuthorizeMcpClientMutationDocument);
};