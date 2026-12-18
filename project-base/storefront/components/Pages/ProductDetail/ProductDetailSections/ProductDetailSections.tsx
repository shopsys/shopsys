import type { ReviewedProductVariantType } from 'components/Blocks/ProductReviews/productReviewTypes';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { TypeFileFragment } from 'graphql/requests/files/fragments/FileFragment.generated';
import { TypeProductReviewConnectionFragment } from 'graphql/requests/productReviews/fragments/ProductReviewConnectionFragment.generated';
import { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { TypeMainVariantDetailFragment } from 'graphql/requests/products/fragments/MainVariantDetailFragment.generated';
import { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { type RefObject, useRef } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useHashNavigation } from 'utils/ui/useHashNavigation';
import { ProductDetailFilesSection } from './ProductDetailFilesSection';
import { ProductDetailOverviewSection } from './ProductDetailOverviewSection';
import { ProductDetailParametersSection } from './ProductDetailParametersSection';
import { ProductDetailRelatedProductsSection } from './ProductDetailRelatedProductsSection';
import { ProductDetailReviewsSection } from './ProductDetailReviewsSection';
import { ProductDetailSectionNavigation } from './ProductDetailSectionNavigation';
import { PRODUCT_DETAIL_SECTIONS_IDS } from './productDetailSectionsConstants';

type ProductDetailSectionsProps = {
    description: string | null;
    parameters: TypeProductDetailFragment['parameters'];
    relatedProducts: TypeListedProductFragment[];
    files: TypeFileFragment[];
    product?: TypeProductDetailFragment | TypeMainVariantDetailFragment;
    purchaseActionRef: RefObject<HTMLElement | null>;
    stickyActionBoundaryRef?: RefObject<HTMLElement | null>;
    initialProductReviews?: TypeProductReviewConnectionFragment | null;
    productUuid: string;
    productFullName: string;
    productVariants?: ReviewedProductVariantType[];
    reviewsTotalCount?: number;
};

export const ProductDetailSections: FC<ProductDetailSectionsProps> = ({
    description,
    parameters,
    relatedProducts,
    files,
    product,
    purchaseActionRef,
    stickyActionBoundaryRef,
    initialProductReviews,
    productUuid,
    productFullName,
    productVariants,
    reviewsTotalCount,
}) => {
    const { t } = useTranslation();
    const [{ data: settingsData }] = useSettingsQuery({ requestPolicy: 'cache-only' });
    const areProductReviewsEnabled = settingsData?.settings?.productReviewsEnabled === true;
    const isOverviewVisible = !!description?.trim();

    const overviewRef = useRef<HTMLDivElement>(null);
    const parametersRef = useRef<HTMLDivElement>(null);
    const sectionsEndRef = useRef<HTMLDivElement>(null);
    const reviewsRef = useRef<HTMLDivElement>(null);
    const filesRef = useRef<HTMLDivElement>(null);
    const relatedProductsRef = useRef<HTMLDivElement>(null);

    // `.filter()` only reads `isVisible`, not `ref.current`.
    const sections = [
        {
            id: PRODUCT_DETAIL_SECTIONS_IDS.overview,
            label: t('Overview'),
            ref: overviewRef,
            isVisible: isOverviewVisible,
        },
        {
            id: PRODUCT_DETAIL_SECTIONS_IDS.parameters,
            label: t('Parameters'),
            ref: parametersRef,
            isVisible: !!parameters.length,
        },
        {
            id: PRODUCT_DETAIL_SECTIONS_IDS.reviews,
            label: reviewsTotalCount ? `${t('Reviews')} (${reviewsTotalCount})` : t('Reviews'),
            ref: reviewsRef,
            isVisible: areProductReviewsEnabled,
        },
        { id: PRODUCT_DETAIL_SECTIONS_IDS.files, label: t('Files'), ref: filesRef, isVisible: !!files.length },
        {
            id: PRODUCT_DETAIL_SECTIONS_IDS.relatedProducts,
            label: t('Related Products'),
            ref: relatedProductsRef,
            isVisible: !!relatedProducts.length,
        },
    ].filter((section) => section.isVisible);

    const { scrollToSection, activeSection } = useHashNavigation(sections);

    // The navigation also hosts the product's floating purchase action, so it stays even without any section.
    if (sections.length === 0 && !product) {
        return null;
    }

    return (
        <div>
            <ProductDetailSectionNavigation
                activeSection={activeSection}
                product={product}
                sections={sections}
                purchaseActionRef={purchaseActionRef}
                stickyActionBoundaryRef={stickyActionBoundaryRef ?? sectionsEndRef}
                onSectionClick={scrollToSection}
            />

            <VerticalStack gap="lg">
                {isOverviewVisible && (
                    <ProductDetailOverviewSection description={description} sectionRef={overviewRef} />
                )}

                {!!parameters.length && (
                    <ProductDetailParametersSection parameters={parameters} sectionRef={parametersRef} />
                )}

                {areProductReviewsEnabled && (
                    <ProductDetailReviewsSection
                        initialProductReviews={initialProductReviews}
                        productName={productFullName}
                        productUuid={productUuid}
                        sectionRef={reviewsRef}
                        variants={productVariants}
                    />
                )}

                {!!files.length && <ProductDetailFilesSection files={files} sectionRef={filesRef} />}

                {!!relatedProducts.length && (
                    <ProductDetailRelatedProductsSection
                        relatedProducts={relatedProducts}
                        sectionRef={relatedProductsRef}
                    />
                )}
            </VerticalStack>

            <div aria-hidden="true" className="h-px" ref={sectionsEndRef} />
        </div>
    );
};
