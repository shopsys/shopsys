import type { ExtendedNextLinkProps } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { formatAverageRating, getProductReviewsSummary } from 'components/Blocks/ProductReviews/productReviewUtils';
import { ReviewStars } from 'components/Blocks/ProductReviews/ReviewStars';
import { PRODUCT_DETAIL_SECTIONS_IDS } from 'components/Pages/ProductDetail/ProductDetailSections/productDetailSectionsConstants';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TIDs } from 'cypress/tids';
import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

type ProductListReviewsSummaryLinkProps = {
    product: TypeCompactProductFragment;
    allowKeyboardFocus?: boolean;
    isReviewCountWrappedOnMobile?: boolean;
    linkType?: ExtendedNextLinkProps['type'];
    productUrl?: string;
};

export const ProductListReviewsSummaryLink: FC<ProductListReviewsSummaryLinkProps> = ({
    product,
    allowKeyboardFocus = true,
    isReviewCountWrappedOnMobile = false,
    linkType,
    productUrl,
    className,
}) => {
    const { t } = useTranslation();
    const { defaultLocale } = useDomainConfig();
    const [{ data: settingsData }] = useSettingsQuery({ requestPolicy: 'cache-only' });

    const areProductReviewsEnabled = settingsData?.settings?.productReviewsEnabled === true;
    const minimalAverageRating = settingsData?.settings?.productReviewMinimalAverageRatingForListing ?? null;
    const reviewsSummary = getProductReviewsSummary(product);

    if (
        !areProductReviewsEnabled ||
        !reviewsSummary ||
        reviewsSummary.totalCount === 0 ||
        reviewsSummary.averageRating === null ||
        (minimalAverageRating !== null && reviewsSummary.averageRating < minimalAverageRating)
    ) {
        return null;
    }

    const formattedAverageRating = formatAverageRating(reviewsSummary.averageRating, defaultLocale);
    const content = (
        <>
            <span className="flex items-center gap-1.5">
                <ReviewStars starClassName="size-4" rating={reviewsSummary.averageRating} />

                <span className="text-text-default font-semibold">{formattedAverageRating}</span>
            </span>

            <span className="text-text-link hover:text-text-link group-focus-visible/reviews-link:text-text-default rounded-sm group-focus-visible/reviews-link:bg-orange-500 hover:underline">
                {t('{{ count }} reviews', { count: reviewsSummary.totalCount })}
            </span>
        </>
    );
    const linkClassName = twMergeCustom(
        // the padding makes the link tall enough to tap, the negative margin keeps the layout of the card
        // and is important because articles reset the bottom margin of nested elements
        '-my-1! py-1',
        'group/reviews-link flex w-fit items-center gap-1.5 text-xs whitespace-nowrap no-underline hover:no-underline focus-visible:outline-hidden',
        isReviewCountWrappedOnMobile && 'flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-1.5',
    );
    const ariaLabel = t('Average rating {{ averageRating }} out of 5, go to reviews', {
        ns: 'accessibility',
        averageRating: formattedAverageRating,
    });

    return (
        <div className={twMergeCustom('flex w-fit', className)}>
            <ExtendedNextLink
                preventRedirectOnTextSelection
                data-focus-color="preserve"
                href={`${productUrl ?? product.slug}#${PRODUCT_DETAIL_SECTIONS_IDS.reviews}`}
                tabIndex={allowKeyboardFocus ? 0 : -1}
                tid={TIDs.blocks_product_list_reviews}
                type={linkType ?? (product.isMainVariant ? 'productMainVariant' : 'product')}
                aria-label={ariaLabel}
                className={linkClassName}
            >
                {content}
            </ExtendedNextLink>
        </div>
    );
};
