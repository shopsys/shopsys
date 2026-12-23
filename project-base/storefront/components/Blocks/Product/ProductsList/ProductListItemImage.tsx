import { Image } from 'components/Basic/Image/Image';
import { TIDs } from 'cypress/tids';
import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import dynamic from 'next/dynamic';
import { forwardRef } from 'react';
import { generateProductImageAlt } from 'utils/productAltText';

import type { ProductImageLoadingProps } from './getProductImageLoadingProps';
import { ProductItemProps } from './ProductListItem';
import { ProductListItemGallery, ProductListItemGalleryHandle } from './ProductListItemGallery';

const ProductFlags = dynamic(() =>
    import('components/Blocks/Product/ProductFlags').then((component) => component.ProductFlags),
);

type ProductListItemImageProps = {
    imageCount?: number;
    imageLoadingProps?: ProductImageLoadingProps;
    isWithImageGallery?: boolean;
    size: ProductItemProps['size'];
    product: TypeCompactProductFragment;
    visibleItemsConfig: ProductItemProps['visibleItemsConfig'];
    tid?: string;
    isProductFlagsVisible?: boolean;
};

export type ProductListItemImageHandle = ProductListItemGalleryHandle;

export const getProductListItemImageSize = (size: ProductItemProps['size']): number => {
    switch (size) {
        case 'extraLarge':
            return 220;
        case 'large':
            return 180;
        case 'medium':
            return 142;
        case 'small':
            return 94;
        case 'extraSmall':
            return 80;
        default:
            return 220;
    }
};

export const ProductListItemImage = forwardRef<ProductListItemImageHandle, ProductListItemImageProps>(
    (
        {
            product,
            visibleItemsConfig,
            size,
            imageCount = 0,
            imageLoadingProps,
            isWithImageGallery = false,
            tid,
            isProductFlagsVisible = true,
        },
        ref,
    ) => {
        const imageSize = getProductListItemImageSize(size);
        const imageAlt = generateProductImageAlt(product.fullName, product.mainCategory?.name, product.mainImage?.name);
        const isGalleryEnabled = isWithImageGallery && imageCount > 1;
        const imageTid = tid || TIDs.product_list_item_image;

        return (
            <div
                className="mx-auto flex w-full flex-col items-center justify-center"
                data-tid={isGalleryEnabled ? imageTid : undefined}
                style={{ maxWidth: imageSize }}
            >
                {isGalleryEnabled ? (
                    <ProductListItemGallery
                        imageAlt={generateProductImageAlt(product.fullName, product.mainCategory?.name)}
                        imageCount={imageCount}
                        imageLoadingProps={imageLoadingProps}
                        imageSize={imageSize}
                        product={product}
                        ref={ref}
                    />
                ) : (
                    <>
                        <div
                            className="flex w-full items-center justify-center"
                            data-tid={imageTid}
                            style={{ height: imageSize }}
                        >
                            {/* sized like the image in the gallery, so the browser does not download it again in another size */}
                            <Image
                                alt={imageAlt}
                                className="h-full w-full object-contain mix-blend-multiply"
                                draggable={false}
                                height={imageSize}
                                src={product.mainImage?.url}
                                width={imageSize}
                                {...imageLoadingProps}
                            />
                        </div>

                        {isWithImageGallery && <span aria-hidden="true" className="h-4" />}
                    </>
                )}

                {isProductFlagsVisible && (
                    <ProductFlags
                        flags={product.flags}
                        percentageDiscount={product.price.percentageDiscount}
                        variant="grid"
                        visibleItemsConfig={visibleItemsConfig}
                    />
                )}
            </div>
        );
    },
);

ProductListItemImage.displayName = 'ProductListItemImage';
