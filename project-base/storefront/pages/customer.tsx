import { CustomerLayout } from 'components/Layout/CustomerLayout';
import { CustomerDashboard } from 'components/Pages/Customer/CustomerDashboard';
import {
    CurrentCustomerUserQueryDocument,
    type TypeCurrentCustomerUserQuery,
} from 'graphql/requests/customer/queries/CurrentCustomerUserQuery.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import { CustomerUserAreaEnum } from 'types/customer';
import { createClient } from 'urql/createClient';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { initServerSideProps } from 'utils/serverSide/initServerSideProps';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';
import { getCustomerDashboardPermissions } from 'utils/user/getCustomerDashboardPermissions';
import { useCustomerBreadcrumbs } from 'utils/user/useCustomerBreadcrumbs';

const CustomerPage: FC = () => {
    const { t } = useTranslation();
    const title = t('Account overview');
    const breadcrumbs = useCustomerBreadcrumbs();

    const gtmStaticPageReadyEvent = useGtmStaticPageReadyEvent(GtmPageType.other, breadcrumbs);
    useGtmPageReadyEvent(gtmStaticPageReadyEvent);

    return (
        <CustomerLayout breadcrumbs={breadcrumbs} defaultTitle={title}>
            <CustomerDashboard title={title} />
        </CustomerLayout>
    );
};

export const getServerSideProps = getServerSidePropsWrapper(
    ({ redisClient, domainConfig, ssrExchange, t }) =>
        async (context) => {
            const client = createClient({ t, ssrExchange, domainConfig, redisClient, context });
            const result = await initServerSideProps({
                context,
                authenticationConfig: { authenticationRequired: true },
                currentCustomerUserPrefetchMode: 'full',
                redisClient,
                domainConfig,
                client,
                ssrExchange,
            });

            if ('props' in result && !(await result.props).isMaintenance) {
                const customer = client.readQuery<TypeCurrentCustomerUserQuery>(CurrentCustomerUserQueryDocument, {})
                    ?.data?.currentCustomerUser;
                const isCompanyUser =
                    domainConfig.type === CustomerUserAreaEnum.B2B &&
                    customer?.__typename === 'CurrentCompanyCustomerUser';
                if (customer && !getCustomerDashboardPermissions(customer.roles, isCompanyUser).canViewDashboard) {
                    return {
                        redirect: {
                            destination: getInternationalizedStaticUrl('/customer/edit-profile', domainConfig.url),
                            permanent: false,
                        },
                    };
                }
            }

            return result;
        },
);

export default CustomerPage;
