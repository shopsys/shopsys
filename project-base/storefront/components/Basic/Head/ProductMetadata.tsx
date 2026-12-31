import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import { TypeMainVariantDetailFragment } from 'graphql/requests/products/fragments/MainVariantDetailFragment.generated';
import { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';
import { TypeProductPriceFragment } from 'graphql/requests/products/fragments/ProductPriceFragment.generated';
import { TypeAvailabilityStatusEnum } from 'graphql/types';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { getIsoDate } from 'utils/formaters/getIsoDate';
import { useDisplayTimezone } from 'utils/formatting/useDisplayTimezone';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapConnectionEdges } from 'utils/mappers/connection';
import { getStringWithoutTrailingSlash } from 'utils/parsing/stringWIthoutSlash';
import { serializeJsonForScriptTag } from 'utils/serialization/serializeJsonForScriptTag';

type ProductMetadataProps = {
    product: TypeProductDetailFragment | TypeMainVariantDetailFragment;
};

export const ProductMetadata: FC<ProductMetadataProps> = ({ product }) => {
    const { currencyCode, url } = useDomainConfig();
    const displayTimezone = useDisplayTimezone();
    const router = useRouter();
    const { t } = useTranslation();

    const reviewsSummary = product.reviewsSummary;
    const hasRating = !!reviewsSummary && reviewsSummary.totalCount > 0 && reviewsSummary.averageRating !== null;

    const reviews = (mapConnectionEdges(product.reviews?.edges) ?? []).map((productReview) => ({
        '@type': 'Review',
        author: {
            '@type': 'Person',
            name: productReview.reviewerName ?? t('Anonymous customer'),
        },
        datePublished: productReview.createdAt.slice(0, 10),
        ...(productReview.text !== null && { reviewBody: productReview.text }),
        reviewRating: {
            '@type': 'Rating',
            ratingValue: productReview.rating,
            bestRating: 5,
            worstRating: 1,
        },
    }));

    const variants =
        product.__typename === 'MainVariant'
            ? product.variants.filter((variant) => !variant.isInquiryType && !variant.isSellingDenied)
            : [];
    const variantPrices = variants.map((variant) => Number(variant.price.priceWithVat));
    const offer = {
        url: getStringWithoutTrailingSlash(url) + router.asPath,
        priceCurrency: currencyCode,
        itemCondition: 'https://schema.org/NewCondition',
        availability: getSchemaOrgAvailability(product.availability.status),
        ...(product.__typename === 'MainVariant'
            ? { '@type': 'AggregateOffer', lowPrice: Math.min(...variantPrices), highPrice: Math.max(...variantPrices) }
            : {
                  '@type': 'Offer',
                  price: product.price.priceWithVat,
                  priceValidUntil: getPriceValidUntil(product.price, displayTimezone),
              }),
    };
    const hasOffers =
        !product.isInquiryType &&
        !product.isSellingDenied &&
        (product.__typename !== 'MainVariant' || variants.length > 0);

    // search engines report a product without an offer, a rating and a review as invalid
    if (!hasOffers && !hasRating && reviews.length === 0) {
        return null;
    }

    return (
        <Head>
            <script
                key="product-metadata"
                id="product-metadata"
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: serializeJsonForScriptTag({
                        '@context': 'https://schema.org/',
                        '@type': 'Product',
                        name: product.fullName,
                        image: product.images.map((image) => image.url),
                        description: product.description
                            ?.replace(/<[^>]*>/g, ' ')
                            .replace(/\s+/g, ' ')
                            .trim(),
                        sku: product.catalogNumber,
                        gtin13: product.ean || undefined,
                        brand: {
                            '@type': 'Brand',
                            name: product.brand?.name,
                        },
                        category: getCategoryPath(product.breadcrumb),
                        offers: hasOffers ? offer : undefined,
                        ...(hasRating && {
                            aggregateRating: {
                                '@type': 'AggregateRating',
                                ratingValue: reviewsSummary.averageRating,
                                reviewCount: reviewsSummary.totalCount,
                                bestRating: 5,
                                worstRating: 1,
                            },
                        }),
                        ...(reviews.length > 0 && { review: reviews }),
                    }),
                }}
            />
        </Head>
    );
};

const schemaOrgAvailabilityByStatus: Record<TypeAvailabilityStatusEnum, string> = {
    [TypeAvailabilityStatusEnum.InStock]: 'https://schema.org/InStock',
    [TypeAvailabilityStatusEnum.OutOfStock]: 'https://schema.org/OutOfStock',
    [TypeAvailabilityStatusEnum.ExpectedRestock]: 'https://schema.org/BackOrder',
    [TypeAvailabilityStatusEnum.Digital]: 'https://schema.org/OnlineOnly',
};

const getSchemaOrgAvailability = (availabilityStatus: TypeAvailabilityStatusEnum): string =>
    schemaOrgAvailabilityByStatus[availabilityStatus];

// the last breadcrumb is the product itself
const getCategoryPath = (breadcrumb: TypeBreadcrumbFragment[]): string | undefined =>
    breadcrumb
        .slice(0, -1)
        .map(({ name }) => name)
        .join(' > ') || undefined;

const getPriceValidUntil = (
    { nextPriceChange, percentageDiscount }: TypeProductPriceFragment,
    timezone: string,
): string | undefined => {
    // without a discount, the next price change is the start of a future special price, not the end of the current one
    const isSpecialPriceActive = !!percentageDiscount;

    return isSpecialPriceActive && nextPriceChange ? getIsoDate(nextPriceChange, timezone) : undefined;
};
