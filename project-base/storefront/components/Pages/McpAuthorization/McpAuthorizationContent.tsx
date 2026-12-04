import { LockCheckIcon } from 'components/Basic/Icon/LockCheckIcon';
import { Button } from 'components/Forms/Button/Button';
import { PageHero } from 'components/Layout/PageHero/PageHero';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { useAuthorizeMcpClientMutation } from 'graphql/requests/mcp/mutations/AuthorizeMcpClientMutation.generated';
import { useMcpClientQuery } from 'graphql/requests/mcp/queries/McpClientQuery.generated';
import { useRouter } from 'next/router';
import { useState } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';

const getQueryParameter = (value: string | string[] | undefined): string | undefined =>
    typeof value === 'string' && value.length > 0 ? value : undefined;

const getRedirectUriWithQuery = (redirectUri: string, query: Record<string, string | undefined>): string => {
    const url = new URL(redirectUri);

    for (const [name, value] of Object.entries(query)) {
        if (value !== undefined) {
            url.searchParams.set(name, value);
        }
    }

    return url.toString();
};

export const McpAuthorizationContent: FC = () => {
    const { t } = useTranslation();
    const { query } = useRouter();
    const clientId = getQueryParameter(query.client_id);
    const redirectUri = getQueryParameter(query.redirect_uri);
    const state = getQueryParameter(query.state);
    const [hasAuthorizationFailed, setHasAuthorizationFailed] = useState(false);
    const [isRedirecting, setIsRedirecting] = useState(false);
    const [{ data: mcpClientData, fetching: isFetchingMcpClient }] = useMcpClientQuery({
        variables: { clientId: clientId ?? '', redirectUri: redirectUri ?? '' },
        pause: clientId === undefined || redirectUri === undefined,
    });
    const [{ fetching: isAuthorizing }, authorizeMcpClient] = useAuthorizeMcpClientMutation();
    const mcpClient = mcpClientData?.mcpClient;

    const onAllow = async () => {
        if (clientId === undefined || redirectUri === undefined) {
            return;
        }

        const authorizationResult = await authorizeMcpClient({
            input: {
                responseType: getQueryParameter(query.response_type) ?? '',
                clientId,
                redirectUri,
                codeChallenge: getQueryParameter(query.code_challenge) ?? '',
                codeChallengeMethod: getQueryParameter(query.code_challenge_method) ?? '',
                state,
            },
        });

        if (authorizationResult.data?.AuthorizeMcpClient === undefined) {
            setHasAuthorizationFailed(true);

            return;
        }

        setIsRedirecting(true);
        window.location.assign(authorizationResult.data.AuthorizeMcpClient);
    };

    const onDeny = () => {
        if (mcpClient === undefined || mcpClient === null) {
            return;
        }

        setIsRedirecting(true);
        window.location.assign(getRedirectUriWithQuery(mcpClient.redirectUri, { error: 'access_denied', state }));
    };

    if (isFetchingMcpClient) {
        return null;
    }

    return (
        <Webline width="sm">
            <VerticalStack gap="sm">
                <PageHero icon={LockCheckIcon} title={t('Connect AI assistant')} />

                {mcpClient === undefined || mcpClient === null || hasAuthorizationFailed ? (
                    <p className="text-text-default">
                        {t('The request of the AI assistant is not valid. Start connecting the assistant again.')}
                    </p>
                ) : (
                    <>
                        <p className="text-text-default">
                            {t(
                                '{{ name }} asks for access to your customer account. It will be able to browse the shop, see your orders and complaints, and prepare your cart. It cannot create orders or pay for them.',
                                { name: mcpClient.name },
                            )}
                        </p>
                        <p className="text-sm text-text-less">
                            {t('After you decide, you will continue to {{ host }}.', {
                                host: new URL(mcpClient.redirectUri).host,
                            })}
                        </p>
                        <p className="text-sm text-text-less">
                            {t('You can remove the access of the assistant in your customer account at any time.')}
                        </p>

                        <div className="flex flex-wrap gap-3">
                            <Button disabled={isAuthorizing || isRedirecting} onClick={onAllow}>
                                {t('Allow access')}
                            </Button>
                            <Button disabled={isRedirecting} variant="secondary" onClick={onDeny}>
                                {t('Deny access')}
                            </Button>
                        </div>
                    </>
                )}
            </VerticalStack>
        </Webline>
    );
};
