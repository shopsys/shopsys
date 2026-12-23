import { PREDEFINED_VISIBLE_ITEMS_CONFIGS } from 'components/Blocks/Product/ProductsList/productListItemConstants';
import { Webline } from 'components/Layout/Webline/Webline';
import { TIDs } from 'cypress/tids';
import { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import dynamic from 'next/dynamic';
import { useId } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { SuggestionsSectionHeader } from './SuggestionsSectionHeader';

const ProductsSlider = dynamic(
    () => import('components/Blocks/Product/ProductsSlider').then((component) => component.ProductsSlider),
    { ssr: false },
);

const VISIBLE_ITEMS_WITHOUT_ADD_TO_CART = { ...PREDEFINED_VISIBLE_ITEMS_CONFIGS.largeItem, addToCart: false };

type OurTipsProps = {
    products: TypeListedProductFragment[];
    isAddToCartHidden?: boolean;
};

export const OurTips: FC<OurTipsProps> = ({ products, isAddToCartHidden }) => {
    const { t } = useTranslation();
    const headingId = useId();

    return (
        <Webline>
            <section aria-labelledby={headingId} data-tid={TIDs.empty_page_suggestions_our_tips}>
                <SuggestionsSectionHeader headingId={headingId} title={t('Our tips')} />

                <ProductsSlider
                    ariaAnchorName="product-slider-our-tips"
                    gtmProductListName={GtmProductListNameType.our_tips}
                    products={products}
                    productItemProps={
                        isAddToCartHidden ? { visibleItemsConfig: VISIBLE_ITEMS_WITHOUT_ADD_TO_CART } : undefined
                    }
                />
            </section>
        </Webline>
    );
};
