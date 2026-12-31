import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { ProductsList } from 'components/Blocks/Product/ProductsList/ProductsList';
import { ProductsListError } from 'components/Blocks/Product/ProductsList/ProductsListError';
import { TypeCategoryDetailFragment } from 'graphql/requests/categories/fragments/CategoryDetailFragment.generated';
import { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { getCategoryOrSeoCategoryGtmProductListName } from 'gtm/utils/getCategoryOrSeoCategoryGtmProductListName';
import { useGtmPaginatedProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmPaginatedProductListViewEvent';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export type CategoryDetailProductsWrapperProps = {
    category: TypeCategoryDetailFragment;
    products: TypeListedProductFragment[] | undefined;
    areProductsFetching: boolean;
    isLoadingMoreProducts: boolean;
    hasNextPage: boolean;
    retryLoadMore?: () => void;
};

export const CategoryDetailProductsWrapper: FC<CategoryDetailProductsWrapperProps> = ({
    category,
    products,
    areProductsFetching,
    isLoadingMoreProducts,
    hasNextPage,
    retryLoadMore,
}) => {
    const { t } = useTranslation();
    const gtmProductListName = getCategoryOrSeoCategoryGtmProductListName(category.originalCategorySlug);
    useGtmPaginatedProductListViewEvent(products, gtmProductListName);

    return (
        <>
            <h2 className="sr-only">{t('Products')}</h2>
            <ProductsList
                areProductsFetching={areProductsFetching}
                category={category}
                gtmMessageOrigin={GtmMessageOriginType.other}
                gtmProductListName={gtmProductListName}
                isLoadingMoreProducts={isLoadingMoreProducts}
                products={products}
                totalCount={category.products.totalCount}
            />
            {retryLoadMore && <ProductsListError />}
            <Pagination
                isWithLoadMore
                isLoadingMore={isLoadingMoreProducts}
                retryLoadMore={retryLoadMore}
                hasNextPage={hasNextPage}
                totalCount={category.products.totalCount}
            />
        </>
    );
};
