import { ExtendedNextLink, type ExtendedNextLinkProps } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { UserIcon } from 'components/Basic/Icon/UserIcon';
import { WriteIcon } from 'components/Basic/Icon/WriteIcon';
import { ProductReviewPhotos } from 'components/Blocks/ProductReviews/ProductReviewPhotos';
import { ProductReviewStatus } from 'components/Blocks/ProductReviews/ProductReviewStatus';
import { ProductReviewDisplayStatus } from 'components/Blocks/ProductReviews/productReviewTypes';
import { getReviewerInitial } from 'components/Blocks/ProductReviews/productReviewUtils';
import { ReviewStars } from 'components/Blocks/ProductReviews/ReviewStars';
import { ReviewStatus } from 'components/Blocks/ProductReviews/ReviewStatus';
import { TypeProductReviewFragment } from 'graphql/requests/productReviews/fragments/ProductReviewFragment.generated';
import { TypeProductReviewStatusEnum } from 'graphql/types';
import { type ReactNode } from 'react';
import { twJoin } from 'tailwind-merge';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

type ProductReviewItemProps = {
    // a review shown on its own grey card (my reviews) instead of a row of a divided list (product detail)
    isCard?: boolean;
    id?: string;
    leadingContent?: ReactNode;
    productReview: Pick<
        TypeProductReviewFragment,
        'reviewerName' | 'productName' | 'product' | 'rating' | 'text' | 'createdAt' | 'images'
    > &
        Partial<Pick<TypeProductReviewFragment, 'responseText' | 'responseCreatedAt'>>;
    productName?: ReactNode;
    reviewTitle?: ReactNode;
    reviewSubjectLink?: Pick<ExtendedNextLinkProps, 'aria-label' | 'href' | 'type'>;
    reviewStatus?: TypeProductReviewStatusEnum;
    status?: ProductReviewDisplayStatus;
};

export const ProductReviewItem: FC<ProductReviewItemProps> = ({
    children,
    className,
    id,
    isCard = false,
    leadingContent,
    productName,
    productReview,
    reviewTitle,
    reviewSubjectLink,
    reviewStatus,
    status,
}) => {
    const { t } = useTranslation();
    const { formatDate } = useFormatDate();

    const reviewerInitial = getReviewerInitial(productReview.reviewerName);
    const reviewerDisplayName = productReview.reviewerName ?? t('Anonymous customer');

    return (
        <li
            className={twMergeCustom(
                'flex flex-col gap-2',
                isCard ? 'rounded-card bg-background-more p-5' : 'border-b-border-less border-b py-5 last:border-b-0',
                className,
            )}
            id={id}
        >
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3">
                {reviewSubjectLink ? (
                    <ExtendedNextLink
                        {...reviewSubjectLink}
                        preventRedirectOnTextSelection
                        className="group/product-link text-text-default hover:text-text-default contents no-underline hover:no-underline focus-visible:outline-hidden"
                        data-focus-color="preserve"
                    >
                        <div className="row-span-2">{leadingContent}</div>

                        <span className="w-fit min-w-0 font-semibold">
                            <span className="rounded-detail group-focus-visible/product-link:bg-focus-background group-focus-visible/product-link:text-text-default! -mx-1 box-decoration-clone px-1 group-hover/product-link:underline">
                                {reviewTitle}
                            </span>
                        </span>
                    </ExtendedNextLink>
                ) : (
                    <>
                        <div className="row-span-2">
                            {leadingContent ?? (
                                <span
                                    aria-hidden="true"
                                    className="bg-background-most mt-1 flex size-10 shrink-0 items-center justify-center rounded-full font-semibold"
                                >
                                    {reviewerInitial ?? <UserIcon className="size-5" />}
                                </span>
                            )}
                        </div>

                        <span className="min-w-0 font-semibold">{reviewTitle ?? reviewerDisplayName}</span>
                    </>
                )}

                {/* on mobile the status sits under the title, so a long product name keeps the whole width */}
                {reviewStatus && (
                    <div className="col-start-2 row-start-2 mt-1 shrink-0 justify-self-start md:col-start-3 md:row-start-1 md:mt-0 md:ml-auto md:justify-self-auto">
                        <ReviewStatus status={reviewStatus} />
                    </div>
                )}

                <div
                    className={twJoin(
                        'col-end-4 flex min-w-0 flex-col gap-3',
                        // a card uses the whole width on mobile, under the product image, title and status
                        isCard
                            ? 'col-start-1 row-start-3 mt-3 md:col-start-2 md:row-start-2 md:mt-0'
                            : 'col-start-2 row-start-2',
                    )}
                >
                    <div className="flex flex-wrap items-center gap-2">
                        <ReviewStars
                            ariaLabel={t('Rated {{ rating }} out of 5 stars', {
                                ns: 'accessibility',
                                rating: productReview.rating,
                            })}
                            rating={productReview.rating}
                        />

                        <span className="text-text-less text-xs">{formatDate(productReview.createdAt)}</span>

                        {productName && (
                            <span className="text-text-less text-xs">
                                {t('variant')} {productName}
                            </span>
                        )}

                        {status && <ProductReviewStatus status={status} />}
                    </div>

                    {productReview.text && <p className="m-0 whitespace-pre-line">{productReview.text}</p>}

                    <ProductReviewPhotos
                        isOnGreyBackground={isCard}
                        galleryName={productReview.product?.fullName ?? productReview.productName}
                        images={productReview.images}
                    />

                    {productReview.responseText && (
                        <div
                            className={twJoin(
                                'rounded-card flex flex-col gap-1 p-4',
                                isCard ? 'bg-background-default' : 'bg-background-more',
                            )}
                        >
                            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                                <div className="flex items-center gap-1">
                                    <WriteIcon aria-hidden className="size-4" focusable="false" />
                                    {t('Shop response')}
                                </div>

                                {productReview.responseCreatedAt && (
                                    <span className="text-text-less text-xs font-normal">
                                        {formatDate(productReview.responseCreatedAt)}
                                    </span>
                                )}
                            </div>

                            <p className="m-0 text-sm whitespace-pre-line">{productReview.responseText}</p>
                        </div>
                    )}

                    {children}
                </div>
            </div>
        </li>
    );
};
