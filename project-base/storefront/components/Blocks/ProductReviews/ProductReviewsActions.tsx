import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { WriteIcon } from 'components/Basic/Icon/WriteIcon';
import { Link } from 'components/Basic/Link/Link';
import { getLinkClassName } from 'components/Basic/Link/linkUtils';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Button } from 'components/Forms/Button/Button';
import { getButtonIconClassName } from 'components/Forms/Button/buttonUtils';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type ProductReviewsActionsProps = {
    canWriteReview: boolean;
    hasAlreadyReviewed: boolean;
    isLoading?: boolean;
    reviewedProductReviewUrl: string | null;
    onWriteReview: () => void;
    policyArticleUrl?: string | null;
};

export const ProductReviewsActions: FC<ProductReviewsActionsProps> = ({
    canWriteReview,
    hasAlreadyReviewed,
    isLoading = false,
    reviewedProductReviewUrl,
    onWriteReview,
    policyArticleUrl,
}) => {
    const { t } = useTranslation();

    return (
        <>
            {policyArticleUrl && (
                <Link className="mx-auto text-sm" href={policyArticleUrl} target="_blank" tone="subtle">
                    {t('How we process and verify reviews')}
                </Link>
            )}

            {isLoading && <Skeleton className="rounded-button h-10 w-full sm:w-48" />}

            {!isLoading && canWriteReview && (
                <Button
                    aria-haspopup="dialog"
                    className="w-full lg:w-auto"
                    size="medium"
                    variant="outline"
                    onClick={onWriteReview}
                >
                    <WriteIcon aria-hidden className={getButtonIconClassName('medium')} />
                    {t('Write a review')}
                </Button>
            )}

            {!isLoading && hasAlreadyReviewed && (
                <p className="text-text-less text-center text-sm lg:text-left">
                    {reviewedProductReviewUrl ? (
                        <ExtendedNextLink
                            className={getLinkClassName()}
                            href={reviewedProductReviewUrl}
                            skeletonType="myReviews"
                        >
                            {t('You have already reviewed this product.')}
                        </ExtendedNextLink>
                    ) : (
                        t('You have already reviewed this product.')
                    )}
                </p>
            )}
        </>
    );
};
