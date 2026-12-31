import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { InfoIcon } from 'components/Basic/Icon/InfoIcon';
import { WarningIcon } from 'components/Basic/Icon/WarningIcon';
import { PageHero, type PageHeroDescriptionRole, type PageHeroVariant } from 'components/Layout/PageHero/PageHero';
import { TIDs } from 'cypress/tids';
import Trans from 'next-translate/Trans';
import { PageType } from 'store/slices/createPageLoadingStateSlice';
import { CombinedError } from 'urql';
import { useIsUserLoggedIn } from 'utils/auth/useIsUserLoggedIn';
import { getUserFriendlyErrors } from 'utils/errors/friendlyErrorMessageParser';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getHtmlWithResponsiveImages } from 'utils/parsing/getHtmlWithResponsiveImages';

type ConfirmationPageContentProps = {
    content?: string;
    error?: CombinedError;
    heading: string;
    headingDescription?: string;
    headingDescriptionRole?: PageHeroDescriptionRole;
    headingIcon: React.ElementType;
    headingVariant?: PageHeroVariant;
    orderDetailUrl?: string;
} & (
    | {
          actionHref: string;
          actionSkeletonType: PageType;
          actionTitle: string;
      }
    | {
          actionHref?: never;
          actionSkeletonType?: never;
          actionTitle?: never;
      }
);

export const ConfirmationPageContent: FC<ConfirmationPageContentProps> = ({
    actionHref,
    actionSkeletonType,
    actionTitle,
    heading,
    headingDescription,
    headingDescriptionRole,
    headingIcon,
    headingVariant,
    content,
    children,
    error,
    orderDetailUrl,
}) => {
    const { t } = useTranslation();
    const isLoggedIn = useIsUserLoggedIn();
    const { applicationError } = error ? getUserFriendlyErrors(error, t) : { applicationError: undefined };
    const isContentExpiredError = applicationError?.type === 'order-sent-page-not-available';

    return (
        <>
            <div className="mb-4 lg:mt-6">
                {actionHref ? (
                    <PageHero
                        actionHref={actionHref}
                        actionSkeletonType={actionSkeletonType}
                        actionTitle={actionTitle}
                        description={headingDescription}
                        descriptionRole={headingDescriptionRole}
                        icon={headingIcon}
                        title={heading}
                        variant={headingVariant}
                    />
                ) : (
                    <PageHero
                        description={headingDescription}
                        descriptionRole={headingDescriptionRole}
                        icon={headingIcon}
                        title={heading}
                        variant={headingVariant}
                    />
                )}
            </div>

            {!!content && (
                <>
                    <div
                        dangerouslySetInnerHTML={{
                            __html: getHtmlWithResponsiveImages(content, { isPageWideContent: true }),
                        }}
                        data-tid={TIDs.order_confirmation_page_text_wrapper}
                        className="text-center"
                    />
                    {children}
                </>
            )}

            {isContentExpiredError && (
                <div className="border-toast-border-warning bg-toast-bg-warning mt-4 flex items-center gap-2 rounded-xl border-1 p-5">
                    <InfoIcon className="text-icon-warning size-5" />

                    <p className="text-sm">
                        {isLoggedIn && orderDetailUrl ? (
                            <Trans
                                i18nKey="Order content has expired. <link>View order details</link>"
                                components={{
                                    link: (
                                        <ExtendedNextLink
                                            aria-label={t('Go to order detail page', { ns: 'accessibility' })}
                                            href={orderDetailUrl}
                                            skeletonType="orderDetailByHash"
                                        />
                                    ),
                                }}
                            />
                        ) : (
                            t('Order content has expired. Check your email for order details.')
                        )}
                    </p>
                </div>
            )}

            {applicationError && !isContentExpiredError && (
                <div className="border-toast-border-error bg-toast-bg-error mt-4 flex items-center gap-2 rounded-xl border-1 p-5">
                    <WarningIcon className="text-icon-error size-5" />

                    <p className="text-sm">{applicationError.message}</p>
                </div>
            )}
        </>
    );
};
