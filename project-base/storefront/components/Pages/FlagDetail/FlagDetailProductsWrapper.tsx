import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { ProductsList } from 'components/Blocks/Product/ProductsList/ProductsList';
import { ProductsListError } from 'components/Blocks/Product/ProductsList/ProductsListError';
import { TypeFlagDetailFragment } from 'graphql/requests/flags/fragments/FlagDetailFragment.generated';
import { FlagProductsQueryDocument } from 'graphql/requests/products/queries/FlagProductsQuery.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useGtmPaginatedProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmPaginatedProductListViewEvent';
import { useProductsData } from 'utils/loadMore/useProductsData';
import { getMappedProducts } from 'utils/mappers/products';

type FlagDetailProductsWrapperProps = {
    flag: TypeFlagDetailFragment;
};

export const FlagDetailProductsWrapper: FC<FlagDetailProductsWrapperProps> = ({ flag }) => {
    const { products, areProductsFetching, hasNextPage, isLoadingMoreProducts, hasProductsError, retryLoadMore } =
        useProductsData(FlagProductsQueryDocument, flag.products.totalCount);
    const flagListedProducts = getMappedProducts(products);

    useGtmPaginatedProductListViewEvent(flagListedProducts, GtmProductListNameType.flag_detail);

    if (hasProductsError && !retryLoadMore) {
        return <ProductsListError />;
    }

    return (
        <>
            <ProductsList
                areProductsFetching={areProductsFetching}
                gtmMessageOrigin={GtmMessageOriginType.other}
                gtmProductListName={GtmProductListNameType.flag_detail}
                isLoadingMoreProducts={isLoadingMoreProducts}
                products={flagListedProducts}
                totalCount={flag.products.totalCount}
            />

            {retryLoadMore && <ProductsListError />}
            <Pagination
                isWithLoadMore
                isLoadingMore={isLoadingMoreProducts}
                retryLoadMore={retryLoadMore}
                hasNextPage={hasNextPage}
                totalCount={flag.products.totalCount}
            />
        </>
    );
};
