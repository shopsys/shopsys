import { TypeCartItemFragment } from 'graphql/requests/cart/fragments/CartItemFragment.generated';
import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { TypeMainVariantDetailFragment } from 'graphql/requests/products/fragments/MainVariantDetailFragment.generated';
import { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';

export type ProductInterfaceType =
    | TypeProductDetailFragment
    | TypeMainVariantDetailFragment
    | TypeCartItemFragment['product']
    | TypeCompactProductFragment;

export type WatchDogProductType =
    | TypeProductDetailFragment
    | TypeMainVariantDetailFragment
    | TypeMainVariantDetailFragment['variants'][number]
    | TypeListedProductFragment;

export type ProductListViewModeType = 'grid' | 'list';

/**
 * How much a product card in a grid holds: `default` is the full card of listings and sliders,
 * `compact` is the small card of narrow sliders with the name, one price line and the wishlist
 * and comparison buttons.
 */
export type ProductListItemDensityType = 'default' | 'compact';
