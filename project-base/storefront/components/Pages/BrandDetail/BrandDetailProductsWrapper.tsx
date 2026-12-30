import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { ProductsList } from 'components/Blocks/Product/ProductsList/ProductsList';
import { ProductsListError } from 'components/Blocks/Product/ProductsList/ProductsListError';
import { TypeBrandDetailFragment } from 'graphql/requests/brands/fragments/BrandDetailFragment.generated';
import { BrandProductsQueryDocument } from 'graphql/requests/products/queries/BrandProductsQuery.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useGtmPaginatedProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmPaginatedProductListViewEvent';
import { useProductsData } from 'utils/loadMore/useProductsData';
import { getMappedProducts } from 'utils/mappers/products';

type BrandDetailProductsWrapperProps = {
    brand: TypeBrandDetailFragment;
};

export const BrandDetailProductsWrapper: FC<BrandDetailProductsWrapperProps> = ({ brand }) => {
    const {
        products: brandProductsData,
        areProductsFetching,
        isLoadingMoreProducts,
        hasNextPage,
        hasProductsError,
        retryLoadMore,
    } = useProductsData(BrandProductsQueryDocument, brand.products.totalCount);
    const listedBrandProducts = getMappedProducts(brandProductsData);

    useGtmPaginatedProductListViewEvent(listedBrandProducts, GtmProductListNameType.brand_detail);

    if (hasProductsError && !retryLoadMore) {
        return <ProductsListError />;
    }

    return (
        <>
            <ProductsList
                areProductsFetching={areProductsFetching}
                gtmMessageOrigin={GtmMessageOriginType.other}
                gtmProductListName={GtmProductListNameType.brand_detail}
                isLoadingMoreProducts={isLoadingMoreProducts}
                products={listedBrandProducts}
                totalCount={brand.products.totalCount}
            />
            {retryLoadMore && <ProductsListError />}
            <Pagination
                isWithLoadMore
                isLoadingMore={isLoadingMoreProducts}
                retryLoadMore={retryLoadMore}
                hasNextPage={hasNextPage}
                totalCount={brand.products.totalCount}
            />
        </>
    );
};
