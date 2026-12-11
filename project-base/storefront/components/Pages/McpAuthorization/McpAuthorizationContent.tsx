import { Alert } from 'components/Basic/Alert/Alert';
import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { CheckmarkIcon } from 'components/Basic/Icon/CheckmarkIcon';
import { CloseIcon } from 'components/Basic/Icon/CloseIcon';
import { LockCheckIcon } from 'components/Basic/Icon/LockCheckIcon';
import { LockCrossIcon } from 'components/Basic/Icon/LockCrossIcon';
import { WarningIcon } from 'components/Basic/Icon/WarningIcon';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { ConfirmationPageContent } from 'components/Blocks/ConfirmationPage/ConfirmationPageContent';
import { SkeletonModuleMcpAuthorization } from 'components/Blocks/Skeleton/SkeletonModuleMcpAuthorization';
import { Button } from 'components/Forms/Button/Button';
import { PageHero } from 'components/Layout/PageHero/PageHero';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { useCurrentCustomerUserQueryData } from 'components/providers/CurrentCustomerUserProvider';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useAuthorizeMcpClientMutation } from 'graphql/requests/mcp/mutations/AuthorizeMcpClientMutation.generated';
import { useMcpClientQuery } from 'graphql/requests/mcp/queries/McpClientQuery.generated';
import { useRouter } from 'next/router';
import Trans from 'next-translate/Trans';
import { useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { CombinedError } from 'urql';
import { getUserFriendlyErrors } from 'utils/errors/friendlyErrorMessageParser';
import { useErrorHandler } from 'utils/errors/useErrorHandler';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getStringFromUrlQuery } from 'utils/parsing/getStringFromUrlQuery';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

const getRedirectUriWithQuery = (redirectUri: string, query: Record<string, string | undefined>): string => {
    const url = new URL(redirectUri);

    for (const [name, value] of Object.entries(query)) {
        if (value !== undefined) {
            url.searchParams.set(name, value);
        }
    }

    return url.toString();
};

const isLoopbackHostname = (hostname: string): boolean =>
    hostname === 'localhost' || hostname === '[::1]' || /^127\.\d+\.\d+\.\d+$/.test(hostname);

export const McpAuthorizationContent: FC = () => {
    const { t } = useTranslation();
    const { query } = useRouter();
    const { url } = useDomainConfig();
    const [customerAiAgentsUrl] = getInternationalizedStaticUrls(['/customer/ai-agents'], url);
    const customerEmail = useCurrentCustomerUserQueryData()?.currentCustomerUser?.email;

    const clientId = getStringFromUrlQuery(query.client_id);
    const redirectUri = getStringFromUrlQuery(query.redirect_uri);
    const state = getStringFromUrlQuery(query.state) || undefined;
    const [hasAuthorizationFailed, setHasAuthorizationFailed] = useState(false);
    const [isRedirecting, setIsRedirecting] = useState(false);

    const [{ data: mcpClientData, fetching: isFetchingMcpClient }] = useMcpClientQuery({
        variables: { clientId, redirectUri },
        pause: clientId === '' || redirectUri === '',
    });
    const [{ fetching: isAuthorizing }, authorizeMcpClient] = useAuthorizeMcpClientMutation();
    const mcpClient = mcpClientData?.mcpClient;

    const showInvalidRequest = () => setHasAuthorizationFailed(true);
    const handleAuthorizationError = useErrorHandler({
        customHandlers: {
            'invalid-mcp-authorization-request': showInvalidRequest,
            'mcp-not-enabled': showInvalidRequest,
        },
    });

    // the request parameters come from the AI assistant, so their validation errors cannot be fixed by the customer
    const hasInvalidRequestParameters = (error: CombinedError | undefined) =>
        error !== undefined && getUserFriendlyErrors(error, t).userError?.validation !== undefined;

    const onAllow = async () => {
        const authorizationResult = await authorizeMcpClient({
            input: {
                responseType: getStringFromUrlQuery(query.response_type),
                clientId,
                redirectUri,
                codeChallenge: getStringFromUrlQuery(query.code_challenge),
                codeChallengeMethod: getStringFromUrlQuery(query.code_challenge_method),
                state,
            },
        });
        const authorizedRedirectUri = authorizationResult.data?.AuthorizeMcpClient;

        if (authorizedRedirectUri === undefined) {
            if (hasInvalidRequestParameters(authorizationResult.error)) {
                showInvalidRequest();

                return;
            }

            handleAuthorizationError(authorizationResult.error);

            return;
        }

        setIsRedirecting(true);
        window.location.assign(authorizedRedirectUri);
    };

    const onDeny = () => {
        if (!mcpClient) {
            return;
        }

        setIsRedirecting(true);
        window.location.assign(getRedirectUriWithQuery(mcpClient.redirectUri, { error: 'access_denied', state }));
    };

    if (isFetchingMcpClient && mcpClientData === undefined) {
        return <SkeletonModuleMcpAuthorization />;
    }

    if (!mcpClient || hasAuthorizationFailed) {
        return (
            <Webline>
                <ConfirmationPageContent
                    heading={t('Connect AI assistant')}
                    headingIcon={LockCrossIcon}
                    headingVariant="error"
                    headingDescription={t(
                        'The request of the AI assistant is not valid. Start connecting the assistant again.',
                    )}
                    headingDescriptionRole={hasAuthorizationFailed ? 'alert' : undefined}
                />
            </Webline>
        );
    }

    const redirectUrl = new URL(mcpClient.redirectUri);
    const isLoopbackRedirect = isLoopbackHostname(redirectUrl.hostname);

    return (
        <Webline width="sm">
            <div className="mb-4 lg:mt-6">
                <PageHero
                    icon={LockCheckIcon}
                    title={t('Connect AI assistant')}
                    description={
                        isLoopbackRedirect ? (
                            <Trans
                                components={{ name: <strong className="wrap-break-word" /> }}
                                i18nKey="<name>“{{ name }}”</name> on your computer asks for access to your customer account."
                                values={{ name: mcpClient.name }}
                            />
                        ) : (
                            <Trans
                                components={{
                                    name: <strong className="wrap-break-word" />,
                                    host: <strong className="wrap-break-word" />,
                                }}
                                i18nKey="<name>“{{ name }}”</name> from <host>{{ host }}</host> asks for access to your customer account."
                                values={{ name: mcpClient.name, host: redirectUrl.host }}
                            />
                        )
                    }
                />
            </div>

            <VerticalStack gap="sm">
                <div className="flex flex-col gap-4 rounded-xl bg-background-more p-4 vl:p-6">
                    <div className="flex flex-col gap-2">
                        <h2 className="h6">{t('The assistant will be able to')}</h2>
                        <ul className="m-0 flex list-none flex-col gap-2 p-0">
                            <McpAuthorizationPermission isAllowed>
                                {t('Browse the shop and its products')}
                            </McpAuthorizationPermission>
                            <McpAuthorizationPermission isAllowed>
                                {t('See your orders and complaints')}
                            </McpAuthorizationPermission>
                            <McpAuthorizationPermission isAllowed>{t('Prepare your cart')}</McpAuthorizationPermission>
                        </ul>
                    </div>

                    <div className="flex flex-col gap-2">
                        <h2 className="h6">{t('The assistant cannot')}</h2>
                        <ul className="m-0 flex list-none flex-col gap-2 p-0">
                            <McpAuthorizationPermission isAllowed={false}>
                                {t('Create orders or pay for them')}
                            </McpAuthorizationPermission>
                        </ul>
                    </div>

                    <dl className="m-0 flex flex-col gap-1 border-border-less border-t pt-4 text-sm">
                        <div className="flex flex-wrap gap-x-1">
                            <dt>{t('Account')}:</dt>
                            <dd className="m-0 break-all font-semibold">
                                {customerEmail ?? <Skeleton className="inline-block h-4 w-44 align-middle" />}
                            </dd>
                        </div>
                    </dl>
                </div>

                {!isLoopbackRedirect && (
                    <Alert icon={WarningIcon} title={t('The shop has not verified this assistant')} variant="warning">
                        <span>
                            <Trans
                                components={{ host: <strong className="wrap-break-word" /> }}
                                i18nKey="Allow access only if you started connecting the assistant yourself in <host>{{ host }}</host>. Never allow access from a link that someone sent you in an e-mail or a message."
                                values={{ host: redirectUrl.host }}
                            />
                        </span>
                    </Alert>
                )}

                <div className="flex flex-wrap justify-center gap-3">
                    <Button disabled={isAuthorizing || isRedirecting} onClick={onAllow}>
                        {t('Allow access')}
                    </Button>
                    <Button disabled={isAuthorizing || isRedirecting} variant="secondary" onClick={onDeny}>
                        {t('Deny access')}
                    </Button>
                </div>

                <p className="text-center text-sm">
                    <Trans
                        components={{
                            link: (
                                <ExtendedNextLink
                                    className="text-sm"
                                    href={customerAiAgentsUrl}
                                    skeletonType="aiAgents"
                                />
                            ),
                        }}
                        i18nKey="You can revoke the access of the assistant at any time in <link>AI assistants</link> in your customer account."
                    />
                </p>
            </VerticalStack>
        </Webline>
    );
};

type McpAuthorizationPermissionProps = {
    isAllowed: boolean;
};

const McpAuthorizationPermission: FC<McpAuthorizationPermissionProps> = ({ isAllowed, children }) => {
    const PermissionIcon = isAllowed ? CheckmarkIcon : CloseIcon;

    return (
        <li className="flex items-center gap-2">
            <PermissionIcon
                aria-hidden="true"
                className={twJoin('size-4 shrink-0', isAllowed ? 'text-icon-success' : 'text-icon-error')}
                focusable="false"
            />
            {children}
        </li>
    );
};
