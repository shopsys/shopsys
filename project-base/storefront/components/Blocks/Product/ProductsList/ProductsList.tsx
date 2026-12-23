import { Adverts } from 'components/Blocks/Adverts/Adverts';
import { SkeletonModuleProductListItem } from 'components/Blocks/Skeleton/SkeletonModuleProductListItem';
import { CategoryDetailContentMessage } from 'components/Pages/CategoryDetail/CategoryDetailContentMessage';
import { usePaginatedListRef } from 'components/providers/PaginationProvider';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { TypeCategoryDetailFragment } from 'graphql/requests/categories/fragments/CategoryDetailFragment.generated';
import { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useCookiesStore } from 'store/useCookiesStore';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { calculatePageSize } from 'utils/loadMore/calculatePageSize';
import { useCurrentLoadMoreQuery } from 'utils/queryParams/useCurrentLoadMoreQuery';
import { useCurrentPageQuery } from 'utils/queryParams/useCurrentPageQuery';
import { ProductItemProps, ProductListViewModeType } from './ProductListItem';
import { ProductsListContent } from './ProductsListContent';
import {
    getProductListGridTwClass,
    ProductListGridVariant,
    productListViewModeListTwClass,
} from './productsListConstants';

type ProductsListProps = {
    products: TypeListedProductFragment[] | undefined;
    gtmProductListName: GtmProductListNameType;
    gtmMessageOrigin: GtmMessageOriginType;
    areProductsFetching?: boolean;
    isLoadingMoreProducts?: boolean;
    totalCount?: number;
    category?: TypeCategoryDetailFragment;
    productItemProps?: Partial<ProductItemProps>;
    gridVariant?: ProductListGridVariant;
};

const getProductListTwClass = (productListViewMode: ProductListViewModeType, gridVariant: ProductListGridVariant) =>
    productListViewMode === 'list' ? productListViewModeListTwClass : getProductListGridTwClass(gridVariant);

// Only as many skeletons as products remain to be loaded, so the page does not shrink after the load
const getRemainingProductsCount = (
    totalCount: number,
    currentPage: number,
    currentLoadMore: number,
    loadedProductsCount: number,
) =>
    Math.min(calculatePageSize(currentLoadMore), totalCount - (currentPage - 1) * DEFAULT_PAGE_SIZE) -
    loadedProductsCount;

export const ProductsList: FC<ProductsListProps> = ({
    products,
    gtmProductListName,
    areProductsFetching,
    isLoadingMoreProducts,
    totalCount,
    category,
    gtmMessageOrigin = GtmMessageOriginType.other,
    productItemProps,
    gridVariant = 'default',
}) => {
    const listRef = usePaginatedListRef();
    const { t } = useTranslation();
    const currentLoadMore = useCurrentLoadMoreQuery();
    const currentPage = useCurrentPageQuery();
    const productListViewMode = useCookiesStore((store) => store.productListViewMode);
    const currentProductListTwClass = getProductListTwClass(productListViewMode, gridVariant);
    const loadingMoreProductsCount =
        totalCount === undefined
            ? DEFAULT_PAGE_SIZE
            : getRemainingProductsCount(totalCount, currentPage, currentLoadMore, products?.length ?? 0);

    if (!products?.length && !areProductsFetching) {
        return <CategoryDetailContentMessage />;
    }

    if (products?.length && !areProductsFetching) {
        return (
            <>
                <h2 className="sr-only">{t('Product list')}</h2>

                <ProductsListContent
                    ref={listRef}
                    className={currentProductListTwClass}
                    gtmMessageOrigin={gtmMessageOrigin}
                    gtmProductListName={gtmProductListName}
                    isWithImageGallery
                    productListViewMode={productListViewMode}
                    productItemProps={{ isInNarrowList: gridVariant === 'narrow', ...productItemProps }}
                    products={products}
                >
                    {category && (
                        <li className="col-span-full row-start-2 mx-auto w-full min-w-0 justify-center">
                            <Adverts isSingle currentCategory={category} positionName="productListSecondRow" />
                        </li>
                    )}
                </ProductsListContent>

                {isLoadingMoreProducts && loadingMoreProductsCount > 0 && (
                    <div className={currentProductListTwClass}>
                        {createEmptyArray(loadingMoreProductsCount).map((_, index) => (
                            <SkeletonModuleProductListItem key={index} productListViewMode={productListViewMode} />
                        ))}
                    </div>
                )}
            </>
        );
    }

    return (
        <div className={currentProductListTwClass}>
            {createEmptyArray(calculatePageSize(currentLoadMore)).map((_, index) => (
                <SkeletonModuleProductListItem key={index} productListViewMode={productListViewMode} />
            ))}
        </div>
    );
};
