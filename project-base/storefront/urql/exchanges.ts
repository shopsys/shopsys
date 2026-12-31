import { devtoolsExchange } from '@urql/devtools';
import { authExchange } from '@urql/exchange-auth';
import { GetServerSidePropsContext, NextPageContext } from 'next';
import { Translate } from 'next-translate';
import { ClientOptions, fetchExchange, SSRExchange } from 'urql';
import { getAuthExchangeOptions } from 'urql/authExchange';
import { cache } from 'urql/cache/cacheExchange';
import { cartModificationsExchange } from 'urql/cartModificationsExchange';
import { DomainConfigType } from 'utils/domain/domainConfig';
import { isClient } from 'utils/isClient';
import { isServerTimingEnabled } from 'utils/serverSide/serverTiming';
import { dedupExchange } from './dedupExchange';
import { getErrorExchange } from './errorExchange';
import { operationNameExchange } from './operationNameExchange';
import { getServerTimingExchange } from './serverTimingExchange';

export const getUrqlExchanges = (
    ssrExchange: SSRExchange,
    t: Translate,
    domainConfig: DomainConfigType,
    context?: GetServerSidePropsContext | NextPageContext,
): ClientOptions['exchanges'] => [
    // Devtools are disabled in production anyway; the inline check lets the build drop them with the graphql parser they import
    ...(process.env.NODE_ENV === 'development' ? [devtoolsExchange] : []),
    dedupExchange,
    ...(!isClient && context?.res && isServerTimingEnabled() ? [getServerTimingExchange(context.res)] : []),
    // Graphcache runs only on the client. On the server, parallel query execution causes
    // normalization collisions when multiple queries return the same entity type (e.g. Category),
    // resulting in empty data and false 404s. Server-side readQuery() uses the SSRExchange instead
    // — see prefetchLayoutQueries() for details.
    ...(isClient ? [cache] : []),
    getErrorExchange(t, domainConfig, context),
    ssrExchange,
    // Below the cache and the SSR exchange, so it receives only network responses. The cart is loaded only on the client.
    ...(isClient ? [cartModificationsExchange] : []),
    authExchange(getAuthExchangeOptions(domainConfig, context)),
    operationNameExchange,
    fetchExchange,
];
