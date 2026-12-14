import { UserText } from 'components/Basic/UserText/UserText';
import { CommonLayout } from 'components/Layout/CommonLayout';
import { Webline } from 'components/Layout/Webline/Webline';
import { FaqItemsQueryDocument, useFaqItemsQuery } from 'graphql/requests/faq/queries/FaqItemsQuery.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { initServerSideProps, ServerSidePropsType } from 'utils/serverSide/initServerSideProps';

const FaqPage: FC<ServerSidePropsType> = () => {
    const { t } = useTranslation();

    const [{ data }] = useFaqItemsQuery();
    const gtmStaticPageReadyEvent = useGtmStaticPageReadyEvent(GtmPageType.other);
    useGtmPageReadyEvent(gtmStaticPageReadyEvent);

    return (
        <CommonLayout defaultTitle={t('Questions and answers')}>
            <Webline>
                <h1 className="mb-4">{t('Questions and answers')}</h1>
                {data?.faqItems.map(({ id, question, answer }) => (
                    <section className="mb-6" key={id}>
                        <h2 className="mb-2">{question}</h2>
                        <UserText htmlContent={answer} />
                    </section>
                ))}
            </Webline>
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
