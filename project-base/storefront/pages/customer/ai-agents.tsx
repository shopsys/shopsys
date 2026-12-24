import { SparklesIcon } from 'components/Basic/Icon/SparklesIcon';
import { CustomerLayout } from 'components/Layout/CustomerLayout';
import { PageHero } from 'components/Layout/PageHero/PageHero';
import { AiAgentsContent } from 'components/Pages/Customer/AiAgents/AiAgentsContent';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import { McpConnectionsQueryDocument } from 'graphql/requests/mcp/queries/McpConnectionsQuery.generated';
import {
    SettingsQueryDocument,
    TypeSettingsQuery,
    TypeSettingsQueryVariables,
} from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import { createClient } from 'urql/createClient';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { initServerSideProps } from 'utils/serverSide/initServerSideProps';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

const AiAgentsPage: FC = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [customerAiAgentsUrl] = getInternationalizedStaticUrls(['/customer/ai-agents'], url);
    const breadcrumbs: TypeBreadcrumbFragment[] = [
        { __typename: 'Link', name: t('AI assistants'), slug: customerAiAgentsUrl },
    ];

    const gtmStaticPageReadyEvent = useGtmStaticPageReadyEvent(GtmPageType.other, breadcrumbs);
    useGtmPageReadyEvent(gtmStaticPageReadyEvent);

    return (
        <CustomerLayout breadcrumbs={breadcrumbs} defaultTitle={t('AI assistants')}>
            <PageHero
                description={t(
                    'AI assistants you allowed to work with your account. They can search products, manage your cart and see your orders, but they cannot create orders or pay.',
                )}
                icon={SparklesIcon}
                title={t('AI assistants')}
            />

            <AiAgentsContent />
        </CustomerLayout>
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

            const settingsQueryResponse = await client
                ?.query<TypeSettingsQuery, TypeSettingsQueryVariables>(SettingsQueryDocument, {})
                .toPromise();

            if (!settingsQueryResponse?.data?.settings?.storefrontMcpEnabled) {
                return {
                    notFound: true,
                };
            }

            return initServerSideProps({
                context,
                client,
                ssrExchange,
                currentCustomerUserPrefetchMode: 'full',
                authenticationConfig: {
                    authenticationRequired: true,
                },
                prefetchedQueries: [{ query: McpConnectionsQueryDocument }],
                redisClient,
                domainConfig,
            });
        },
);

export default AiAgentsPage;
