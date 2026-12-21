import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { ChatIcon } from 'components/Basic/Icon/ChatIcon';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { UserText } from 'components/Basic/UserText/UserText';
import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { PageHero } from 'components/Layout/PageHero/PageHero';
import { Webline } from 'components/Layout/Webline/Webline';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { PaginationProvider } from 'components/providers/PaginationProvider';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { useFaqItemsQuery } from 'graphql/requests/faq/queries/FaqItemsQuery.generated';
import { useRef } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapConnectionEdges } from 'utils/mappers/connection';
import { useCurrentPageQuery } from 'utils/queryParams/useCurrentPageQuery';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';

export const FaqContent: FC = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const listRef = useRef<HTMLDivElement>(null);
    const page = useCurrentPageQuery();
    const [{ data, error }] = useFaqItemsQuery({
        variables: { first: DEFAULT_PAGE_SIZE, after: getEndCursor(page) },
    });
    const items = mapConnectionEdges(data?.faqItems.edges);
    const contactUrl = getInternationalizedStaticUrl('/contact-form', url);

    return (
        <Webline className="my-8" width="vl">
            {data && items?.length ? (
                <>
                    <PageHero icon={ChatIcon} title={t('Questions and answers')} variant="info" />
                    <div ref={listRef} className="scroll-mt-fixed-header mt-6 flex flex-col gap-2 lg:mt-8 lg:gap-3">
                        {items.map(({ uuid, question, answer }) => (
                            <details
                                className="group bg-background-more open:border-border-less open:bg-background-default hover:border-border-brand has-focus-visible:border-border-brand min-w-0 rounded-xl border border-transparent transition-colors"
                                key={uuid}
                            >
                                <summary className="font-secondary focus-visible:outline-focus-ring flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 lg:px-7 lg:text-lg [&::-webkit-details-marker]:hidden">
                                    <span className="min-w-0 wrap-anywhere">{question}</span>
                                    <ArrowIcon
                                        aria-hidden="true"
                                        className="text-icon-less group-open:text-icon-accent size-6 shrink-0 group-open:rotate-180"
                                    />
                                </summary>
                                <div className="border-border-less mx-5 border-t pt-4 pb-5 wrap-anywhere lg:mx-7 [&_.user-text]:max-w-prose [&_.user-text>:last-child]:mb-0">
                                    <UserText htmlContent={answer} />
                                </div>
                            </details>
                        ))}
                    </div>
                    {data.faqItems.totalCount > DEFAULT_PAGE_SIZE && (
                        <PaginationProvider paginationScrollTargetRef={listRef}>
                            <Pagination totalCount={data.faqItems.totalCount} />
                        </PaginationProvider>
                    )}
                    <div className="mt-8 flex flex-col items-center gap-4 text-center">
                        <h2 className="h4">{t('Didn’t find the answer?')}</h2>
                        <LinkButton href={contactUrl} skeletonType="contact" variant="secondary">
                            {t('Write to us')}
                        </LinkButton>
                    </div>
                </>
            ) : data?.faqItems.totalCount ? (
                <PageHero
                    actionHref={getInternationalizedStaticUrl('/faq', url)}
                    actionSkeletonType="article"
                    actionTitle={t('Questions and answers')}
                    icon={ChatIcon}
                    title={t('Something wrong happened... Page not found')}
                    variant="info"
                />
            ) : data || error ? (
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
            ) : (
                <Skeleton className="h-28 w-full" />
            )}
        </Webline>
    );
};
