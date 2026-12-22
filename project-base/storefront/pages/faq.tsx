import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { CommonLayout } from 'components/Layout/CommonLayout';
import { FaqContent } from 'components/Pages/Faq/FaqContent';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import {
    FaqItemsQueryDocument,
    TypeFaqItemsQueryVariables,
} from 'graphql/requests/faq/queries/FaqItemsQuery.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getNumberFromUrlQuery } from 'utils/parsing/getNumberFromUrlQuery';
import { PAGE_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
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
    const page = getNumberFromUrlQuery(context.query[PAGE_QUERY_PARAMETER_NAME], 1);

    return initServerSideProps<TypeFaqItemsQueryVariables>({
        context,
        prefetchedQueries: [
            {
                query: FaqItemsQueryDocument,
                variables: { first: DEFAULT_PAGE_SIZE, after: getEndCursor(page) },
            },
        ],
        redisClient,
        domainConfig,
        t,
    });
});

export default FaqPage;
