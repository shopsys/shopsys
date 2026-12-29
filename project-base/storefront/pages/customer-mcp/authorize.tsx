import { CommonLayout } from 'components/Layout/CommonLayout';
import { McpAuthorizationContent } from 'components/Pages/McpAuthorization/McpAuthorizationContent';
import { createClient } from 'urql/createClient';
import { getUnauthenticatedRedirectSSR } from 'utils/auth/getUnauthenticatedRedirectSSR';
import { isUserLoggedInSSR } from 'utils/auth/isUserLoggedInSSR';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getUrlWithoutGetParameters } from 'utils/parsing/getUrlWithoutGetParameters';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { initServerSideProps, ServerSidePropsType } from 'utils/serverSide/initServerSideProps';

const McpAuthorizationPage: FC<ServerSidePropsType> = () => {
    const { t } = useTranslation();

    return (
        <CommonLayout defaultMetaRobots="noindex, nofollow" defaultTitle={t('Connect AI assistant')}>
            <McpAuthorizationContent />
        </CommonLayout>
    );
};

export const getServerSideProps = getServerSidePropsWrapper(
    ({ redisClient, domainConfig, ssrExchange, t }) =>
        async (context) => {
            const client = createClient({
                t,
                ssrExchange,
                domainConfig,
                redisClient,
                context,
            });
            const serverSideProps = await initServerSideProps({
                context,
                client,
                redisClient,
                domainConfig,
                ssrExchange,
            });

            // the authorization request parameters of the AI assistant must survive the login, so the whole URL is kept
            if (!isUserLoggedInSSR(client)) {
                const pathWithoutQuery = getUrlWithoutGetParameters(context.resolvedUrl);

                return getUnauthenticatedRedirectSSR(
                    pathWithoutQuery,
                    domainConfig.url,
                    context,
                    context.resolvedUrl.slice(pathWithoutQuery.length) || null,
                );
            }

            return serverSideProps;
        },
);

export default McpAuthorizationPage;
