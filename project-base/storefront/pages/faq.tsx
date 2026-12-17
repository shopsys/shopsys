import { CommonLayout } from 'components/Layout/CommonLayout';
import { FaqContent } from 'components/Pages/Faq/FaqContent';
import { FaqItemsQueryDocument } from 'graphql/requests/faq/queries/FaqItemsQuery.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { initServerSideProps, ServerSidePropsType } from 'utils/serverSide/initServerSideProps';

const FaqPage: FC<ServerSidePropsType> = () => {
    const { t } = useTranslation();

    const gtmStaticPageReadyEvent = useGtmStaticPageReadyEvent(GtmPageType.other);
    useGtmPageReadyEvent(gtmStaticPageReadyEvent);

    return (
        <CommonLayout defaultTitle={t('Questions and answers')}>
            <FaqContent />
        </CommonLayout>
    );
};

export const getServerSideProps = getServerSidePropsWrapper(({ redisClient, domainConfig, t }) => async (context) => {
    return initServerSideProps({
        context,
        prefetchedQueries: [{ query: FaqItemsQueryDocument }],
        redisClient,
        domainConfig,
        t,
    });
});

export default FaqPage;
