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
    const reviewCountText = t('{{ count }} reviews', { count: reviewsSummary.totalCount });
    const content = (
        <>
            <span className="flex items-center gap-1.5">
                <ReviewStars starClassName="size-4" rating={reviewsSummary.averageRating} />

                <span className="text-text-default font-semibold">{formattedAverageRating}</span>
            </span>
            {/* separates the two texts in the accessible name */}{' '}
            <span className="text-text-link hover:text-text-link group-focus-visible/reviews-link:text-text-default rounded-sm group-focus-visible/reviews-link:bg-orange-500 hover:underline">
                {reviewCountText}
            </span>
        </>
    );
    const rootClassName = twMergeCustom(
        'group/reviews-link flex w-fit items-center gap-1.5 text-xs whitespace-nowrap no-underline hover:no-underline focus-visible:outline-hidden',
        isReviewCountWrappedOnMobile && 'flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-1.5',
        className,
    );
    const ratingDescription = t('Average rating {{ averageRating }} out of 5', {
        ns: 'accessibility',
        averageRating: formattedAverageRating,
    });

    return (
        <ExtendedNextLink
            preventRedirectOnTextSelection
            data-focus-color="preserve"
            href={`${productUrl ?? product.slug}#${PRODUCT_DETAIL_SECTIONS_IDS.reviews}`}
            tabIndex={allowKeyboardFocus ? 0 : -1}
            tid={TIDs.blocks_product_list_reviews}
            type={linkType ?? (product.isMainVariant ? 'productMainVariant' : 'product')}
            aria-label={`${formattedAverageRating} ${reviewCountText}. ${ratingDescription}`}
            className={rootClassName}
        >
            {content}
        </ExtendedNextLink>
    );
};
