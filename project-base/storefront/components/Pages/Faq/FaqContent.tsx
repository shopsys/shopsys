import { ChatIcon } from 'components/Basic/Icon/ChatIcon';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { PageHero } from 'components/Layout/PageHero/PageHero';
import { Webline } from 'components/Layout/Webline/Webline';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { useFaqItemsQuery } from 'graphql/requests/faq/queries/FaqItemsQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapConnectionEdges } from 'utils/mappers/connection';
import { useCurrentPageQuery } from 'utils/queryParams/useCurrentPageQuery';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';
import { FaqList } from './FaqList';

export const FaqContent: FC = () => (
    <Webline className="my-8" width="vl">
        <FaqPageContent />
    </Webline>
);

const FaqPageContent: FC = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const page = useCurrentPageQuery();
    const [{ data, error }] = useFaqItemsQuery({
        variables: { first: DEFAULT_PAGE_SIZE, after: getEndCursor(page) },
    });

    if (!data && !error) {
        return <Skeleton className="h-28 w-full" />;
    }

    const contactUrl = getInternationalizedStaticUrl('/contact-form', url);

    if (!data?.faqItems.totalCount) {
        return (
            <PageHero
                actionHref={contactUrl}
                actionSkeletonType="contact"
                actionTitle={t('Write to us')}
                icon={ChatIcon}
                title={t('Questions and answers')}
                variant="info"
                description={
                    error
                        ? t('Questions could not be loaded. You can still contact us.')
                        : t('There are no questions here yet. Our customer service team can help.')
                }
            />
        );
    }

    const items = mapConnectionEdges(data.faqItems.edges);

    if (!items?.length) {
        return (
            <PageHero
                actionHref={getInternationalizedStaticUrl('/faq', url)}
                actionSkeletonType="article"
                actionTitle={t('Questions and answers')}
                icon={ChatIcon}
                title={t('Something wrong happened... Page not found')}
                variant="info"
            />
        );
    }

    return (
        <>
            <PageHero icon={ChatIcon} title={t('Questions and answers')} variant="info" />
            <FaqList items={items} totalCount={data.faqItems.totalCount} />
            <div className="mt-8 flex flex-col items-center gap-4 text-center">
                <h2 className="h4">{t('Didn’t find the answer?')}</h2>
                <LinkButton href={contactUrl} skeletonType="contact" variant="secondary">
                    {t('Write to us')}
                </LinkButton>
            </div>
        </>
    );
};
