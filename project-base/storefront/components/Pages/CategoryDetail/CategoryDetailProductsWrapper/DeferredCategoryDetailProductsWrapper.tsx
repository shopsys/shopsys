import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { CategoryProductsQueryDocument } from 'graphql/requests/products/queries/CategoryProductsQuery.generated';
import { useSessionStore } from 'store/useSessionStore';
import { useProductsData } from 'utils/loadMore/useProductsData';
import { getMappedProducts } from 'utils/mappers/products';
import { useDeferredRender } from 'utils/useDeferredRender';
import { CategoryDetailProductsWrapper, CategoryDetailProductsWrapperProps } from './CategoryDetailProductsWrapper';
import { CategoryDetailProductsWrapperPlaceholder } from './CategoryDetailProductsWrapperPlaceholder';

type DeferredCategoryDetailProductsWrapperProps = Pick<CategoryDetailProductsWrapperProps, 'category'>;

export const DeferredCategoryDetailProductsWrapper: FC<DeferredCategoryDetailProductsWrapperProps> = ({ category }) => {
    const wasRedirectedToSeoCategory = useSessionStore((s) => s.wasRedirectedToSeoCategory);
    const setWasRedirectedToSeoCategory = useSessionStore((s) => s.setWasRedirectedToSeoCategory);
    const { products, areProductsFetching, hasNextPage, isLoadingMoreProducts } = useProductsData(
        CategoryProductsQueryDocument,
        category.products.totalCount,
        {
            shouldAbortFetchingProducts: wasRedirectedToSeoCategory,
            abortedFetchCallback: () => setWasRedirectedToSeoCategory(false),
        },
    );
    const mappedProducts = getMappedProducts(products);
    const shouldRender = useDeferredRender('product_list');

    return (
        <>
            {shouldRender ? (
                <CategoryDetailProductsWrapper
                    areProductsFetching={areProductsFetching}
                    category={category}
                    isLoadingMoreProducts={isLoadingMoreProducts}
                    products={mappedProducts}
                />
            ) : (
                <CategoryDetailProductsWrapperPlaceholder category={category} products={mappedProducts} />
            )}

            {/* outside of the deferred list, so the links to the next pages are already in the server HTML */}
            <Pagination isWithLoadMore hasNextPage={hasNextPage} totalCount={category.products.totalCount} />
        </>
    );
};
