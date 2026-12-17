import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { ChatIcon } from 'components/Basic/Icon/ChatIcon';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { UserText } from 'components/Basic/UserText/UserText';
import { PageHero } from 'components/Layout/PageHero/PageHero';
import { Webline } from 'components/Layout/Webline/Webline';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useFaqItemsQuery } from 'graphql/requests/faq/queries/FaqItemsQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';

export const FaqContent: FC = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [{ data, error }] = useFaqItemsQuery();
    const contactUrl = getInternationalizedStaticUrl('/contact-form', url);

    return (
        <Webline className="my-8" width="vl">
            {data?.faqItems.length ? (
                <>
                    <PageHero icon={ChatIcon} title={t('Questions and answers')} variant="info" />
                    <div className="mt-6 flex flex-col gap-2 lg:mt-8 lg:gap-3">
                        {data.faqItems.map(({ id, question, answer }) => (
                            <details
                                className="group min-w-0 rounded-xl border border-transparent bg-background-more transition-colors open:border-border-less open:bg-background-default hover:border-border-brand has-focus-visible:border-border-brand"
                                key={id}
                            >
                                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-4 font-secondary font-semibold focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-offset-2 lg:px-7 lg:text-lg [&::-webkit-details-marker]:hidden">
                                    <span className="wrap-anywhere min-w-0">{question}</span>
                                    <ArrowIcon
                                        aria-hidden="true"
                                        className="size-6 shrink-0 text-icon-less group-open:rotate-180 group-open:text-icon-accent"
                                    />
                                </summary>
                                <div className="wrap-anywhere mx-5 border-border-less border-t pt-4 pb-5 lg:mx-7 [&_.user-text>:last-child]:mb-0 [&_.user-text]:max-w-prose">
                                    <UserText htmlContent={answer} />
                                </div>
                            </details>
                        ))}
                    </div>
                </>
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
