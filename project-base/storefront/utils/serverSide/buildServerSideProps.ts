import { GetServerSidePropsResult } from 'next';
import loadNamespaces from 'next-translate/loadNamespaces';
import { getCurrentCustomerUserRoles } from 'utils/auth/getCurrentCustomerUserRoles';
import { getIsUserAuthorizedToViewPage } from 'utils/auth/getIsUserAuthorizedToViewPage';
import { getUnauthenticatedRedirectSSR } from 'utils/auth/getUnauthenticatedRedirectSSR';
import { isUserLoggedInSSR } from 'utils/auth/isUserLoggedInSSR';
import { getTranslationVersion } from 'utils/i18n/getTranslationVersion';
import { isEnvironment } from 'utils/isEnvironment';
import { isFullPageRequest } from 'utils/isFullPageRequest';
import { getUrlWithoutGetParameters } from 'utils/parsing/getUrlWithoutGetParameters';
import { getServerSideInternationalizedStaticUrl } from 'utils/staticUrls/getServerSideInternationalizedStaticUrl';
import { applyStorefrontDevelopmentCspAppendices } from './cspHelpers';
import { getIpAddressFromRequest } from './getIpAddressFromRequest';
import { BuildServerSidePropsParams, ServerSidePropsType } from './types';

const I18N_NAMESPACES = ['common', 'accessibility'];

export const buildServerSideProps = async ({
    layoutResult,
    client,
    redisClient,
    ssrExchange: ssrCache,
    context,
    domainConfig,
    authenticationConfig = { authenticationRequired: false },
    additionalProps = {},
    pageQueryResults = [],
}: BuildServerSidePropsParams): Promise<GetServerSidePropsResult<Omit<ServerSidePropsType, 'cookiesStore'>>> => {
    const { resolvedQueries } = layoutResult;

    const allResults = [...pageQueryResults, ...resolvedQueries];
    const settingsResult = allResults.find((query) => query.data?.settings?.cspHeader !== undefined);
    let cspHeaderValue = settingsResult?.data?.settings?.cspHeader;

    if (cspHeaderValue) {
        if (isEnvironment('development')) {
            cspHeaderValue = applyStorefrontDevelopmentCspAppendices(cspHeaderValue);
        }

        context.res.setHeader('Content-Security-Policy', cspHeaderValue);
    }

    const slugResult = allResults.find((query) => !!query.data?.slug?.slug);
    const parsedSlug = slugResult?.data.slug.slug;

    const { trimmedUrlWithoutQueryParams, queryParams } = getServerSideInternationalizedStaticUrl(
        context,
        domainConfig.url,
    );

    if (parsedSlug && parsedSlug !== trimmedUrlWithoutQueryParams) {
        return {
            redirect: {
                statusCode: 301,
                destination: `${parsedSlug}${queryParams ?? ''}`,
            },
        };
    }

    if (authenticationConfig.authenticationRequired) {
        const isUserLoggedIn = isUserLoggedInSSR(client);

        if (!isUserLoggedIn) {
            return getUnauthenticatedRedirectSSR(
                getUrlWithoutGetParameters(context.resolvedUrl),
                domainConfig.url,
                context,
                queryParams,
            );
        }
    }

    let isForbidden = false;
    const customerUserRoles = getCurrentCustomerUserRoles(client);

    if (authenticationConfig.authorizedRoles || authenticationConfig.authorizedAreas) {
        const isUserAuthorized = getIsUserAuthorizedToViewPage(
            customerUserRoles,
            domainConfig.type,
            authenticationConfig.authorizedRoles,
            authenticationConfig.authorizedAreas,
        );

        if (!isUserAuthorized) {
            context.res.statusCode = 403;
            isForbidden = true;
        }
    }

    const isMaintenance = allResults.some((query) => query.error?.response?.status === 503);
    if (isMaintenance) {
        context.res.statusCode = 503;
    }

    const ipAddress = getIpAddressFromRequest(context.req);
    const isFullPageLoad = isFullPageRequest(context.req.headers);
    const translationProps = isFullPageLoad
        ? await loadNamespaces({
              locale: domainConfig.defaultLocale,
              pathname: trimmedUrlWithoutQueryParams,
              namespaces: I18N_NAMESPACES,
          })
        : { __lang: domainConfig.defaultLocale };

    const translationVersion = await getTranslationVersion(redisClient);
    const translationMetadata = {
        __namespaceNames: I18N_NAMESPACES,
        ...(translationVersion !== undefined && { __translationVersion: translationVersion }),
    };

    const serializedTranslationProps = {
        __lang: translationProps.__lang,
        ...translationMetadata,
        ...(isFullPageLoad ? { __namespaces: translationProps.__namespaces } : {}),
    };

    return {
        props: {
            ...serializedTranslationProps,
            domainConfig,
            // JSON.parse(JSON.stringify()) fix of https://github.com/vercel/next.js/issues/11993
            urqlState: JSON.parse(JSON.stringify(ssrCache.extractData())),
            isMaintenance,
            isForbidden,
            customerUserRoles,
            ...(ipAddress !== undefined && { ipAddress }),
            ...additionalProps,
        },
    };
};
