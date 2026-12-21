import { SuggestionsSectionHeader } from 'components/Blocks/EmptyPageSuggestions/SuggestionsSectionHeader';
import { Webline } from 'components/Layout/Webline/Webline';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TIDs } from 'cypress/tids';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import dynamic from 'next/dynamic';
import { useId } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useWishlistPage } from 'utils/productLists/wishlist/useWishlist';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

const ProductsSlider = dynamic(
    () => import('components/Blocks/Product/ProductsSlider').then((component) => component.ProductsSlider),
    { ssr: false },
);

/**
 * The wishlist of a signed-in customer and of a guest alike, so the way back to a purchase from an empty cart is one
 * click.
 */
export const SavedInWishlist: FC = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [wishlistUrl] = getInternationalizedStaticUrls(['/wishlist'], url);
    const { wishlist } = useWishlistPage(1, 0);
    const headingId = useId();

    if (!wishlist?.products.length) {
        return null;
    }

    return (
        <Webline>
            <section aria-labelledby={headingId} data-tid={TIDs.cart_page_saved_in_wishlist}>
                <SuggestionsSectionHeader
                    headingId={headingId}
                    link={{ href: wishlistUrl, label: t('Open wishlist'), skeletonType: 'wishlist' }}
                    title={t('Saved in your wishlist')}
                />

                <ProductsSlider
                    ariaAnchorName="product-slider-saved-in-wishlist"
                    gtmProductListName={GtmProductListNameType.wishlist}
                    products={wishlist.products}
                />
            </section>
        </Webline>
    );
};
