import type { ImageProps } from 'components/Basic/Image/Image';
import type { TypeCategoryDetailFragment } from 'graphql/requests/categories/fragments/CategoryDetailFragment.generated';
import { EAGER_PRODUCT_IMAGES_COUNT } from './productsListConstants';

export type ProductImageLoadingProps = Pick<ImageProps, 'loading' | 'fetchPriority'>;

/**
 * Bestsellers above the list of a category push all its products below the visible part of the page. The description
 * and the subcategories usually do not, so they do not change the loading
 */
export const getEagerProductImagesCount = (category?: Pick<TypeCategoryDetailFragment, 'bestsellers'>): number => {
    const isListBelowBestsellers = !!category?.bestsellers.length;

    return isListBelowBestsellers ? 0 : EAGER_PRODUCT_IMAGES_COUNT;
};

/**
 * Loading of a product image by its position. Shared by the product list and by its lightweight version rendered on
 * the server, so the browser requests the first images already from the server HTML
 */
export const getProductImageLoadingProps = (index: number, eagerImagesCount: number): ProductImageLoadingProps => {
    if (index >= eagerImagesCount) {
        return { loading: 'lazy' };
    }

    // the first image is usually the largest element of the page on a phone
    return { loading: 'eager', fetchPriority: index === 0 ? 'high' : undefined };
};
