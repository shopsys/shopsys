import { formatAverageRating } from 'components/Blocks/ProductReviews/productReviewUtils';
import { ReviewStars } from 'components/Blocks/ProductReviews/ReviewStars';
import { PRODUCT_DETAIL_SECTIONS_IDS } from 'components/Pages/ProductDetail/ProductDetailSections/productDetailSectionsConstants';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeProductReviewsSummaryFragment } from 'graphql/requests/productReviews/fragments/ProductReviewsSummaryFragment.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type ProductReviewsSummaryBadgeProps = {
    reviewsSummary: TypeProductReviewsSummaryFragment | null;
};

export const ProductReviewsSummaryBadge: FC<ProductReviewsSummaryBadgeProps> = ({ reviewsSummary }) => {
    const { t } = useTranslation();
    const { defaultLocale } = useDomainConfig();

    if (!reviewsSummary || reviewsSummary.totalCount === 0 || reviewsSummary.averageRating === null) {
        return null;
    }

    const formattedAverageRating = formatAverageRating(reviewsSummary.averageRating, defaultLocale);
    const reviewCountText = t('{{ count }} reviews', { count: reviewsSummary.totalCount });
    const ratingDescription = t('Average rating {{ averageRating }} out of 5', {
        ns: 'accessibility',
        averageRating: formattedAverageRating,
    });

    return (
        <div className="flex items-center gap-2 self-start text-sm">
            <ReviewStars rating={reviewsSummary.averageRating} />

            <span aria-hidden="true" className="text-text-default font-semibold">
                {formattedAverageRating}
            </span>

            <a
                aria-label={`${reviewCountText}. ${ratingDescription}`}
                className="text-link-default hover:text-link-hovered text-sm no-underline hover:underline"
                href={`#${PRODUCT_DETAIL_SECTIONS_IDS.reviews}`}
            >
                {reviewCountText}
            </a>
        </div>
    );
};
