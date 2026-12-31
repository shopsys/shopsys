import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { UserText } from 'components/Basic/UserText/UserText';
import { Webline } from 'components/Layout/Webline/Webline';
import { TIDs } from 'cypress/tids';
import { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';
import { Fragment, RefObject } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { ProductDetailSectionHeading } from './ProductDetailSectionHeading';
import { PRODUCT_DETAIL_SECTIONS_IDS } from './productDetailSectionsConstants';

type ProductDetailOverviewSectionProps = {
    categories: TypeProductDetailFragment['categories'];
    description: string | null;
    sectionRef: RefObject<HTMLDivElement | null>;
};

export const ProductDetailOverviewSection = ({
    categories,
    description,
    sectionRef,
}: ProductDetailOverviewSectionProps) => {
    const { t } = useTranslation();

    return (
        <div
            className="scroll-mt-fixed-header-with-navigation"
            data-tid={`${TIDs.product_detail_section_}${PRODUCT_DETAIL_SECTIONS_IDS.overview}`}
            id={PRODUCT_DETAIL_SECTIONS_IDS.overview}
            ref={sectionRef}
            tabIndex={-1}
        >
            <Webline width="vl">
                <ProductDetailSectionHeading>{t('Overview')}</ProductDetailSectionHeading>

                {description && <UserText htmlContent={description} />}

                {categories.length > 0 && (
                    <p className="mt-4">
                        {t('Find in categories:')}{' '}
                        {categories.map((category, index) => (
                            <Fragment key={category.slug}>
                                {index > 0 && ', '}
                                <ExtendedNextLink href={category.slug} type="category">
                                    {category.name}
                                </ExtendedNextLink>
                            </Fragment>
                        ))}
                    </p>
                )}
            </Webline>
        </div>
    );
};
