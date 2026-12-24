import { CommonLayout } from 'components/Layout/CommonLayout';
import { LoginContent } from 'components/Pages/Login/LoginContent';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import { createClient } from 'urql/createClient';
import { getSameOriginPath } from 'utils/auth/getSameOriginPath';
import { isUserLoggedInSSR } from 'utils/auth/isUserLoggedInSSR';
import { getBasePathWithLocale } from 'utils/domain/domainUtils';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { initServerSideProps, ServerSidePropsType } from 'utils/serverSide/initServerSideProps';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

const LoginPage: FC<ServerSidePropsType> = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [loginUrl] = getInternationalizedStaticUrls(['/login'], url);
    const breadcrumbs: TypeBreadcrumbFragment[] = [{ __typename: 'Link', name: t('Login'), slug: loginUrl }];
    const gtmStaticPageReadyEvent = useGtmStaticPageReadyEvent(GtmPageType.other, breadcrumbs);
    useGtmPageReadyEvent(gtmStaticPageReadyEvent);

    return (
        <CommonLayout breadcrumbs={breadcrumbs} defaultTitle={t('Login')}>
            <LoginContent />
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

            const isLogged = isUserLoggedInSSR(client);

            if (isLogged) {
                const redirectPath =
                    typeof context.query.r === 'string'
                        ? getSameOriginPath(context.query.r, new URL(domainConfig.url).origin)
                        : null;

                return {
                    redirect: {
                        statusCode: 302,
                        destination: getBasePathWithLocale(redirectPath ?? '/', context),
                    },
                };
            }

            return serverSideProps;
        },
);

export default LoginPage;
