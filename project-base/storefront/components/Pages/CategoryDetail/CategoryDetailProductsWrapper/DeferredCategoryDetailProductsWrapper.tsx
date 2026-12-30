import { ProductsListError } from 'components/Blocks/Product/ProductsList/ProductsListError';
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
    const { products, areProductsFetching, hasNextPage, isLoadingMoreProducts, hasProductsError, retryLoadMore } =
        useProductsData(CategoryProductsQueryDocument, category.products.totalCount, {
            shouldAbortFetchingProducts: wasRedirectedToSeoCategory,
            abortedFetchCallback: () => setWasRedirectedToSeoCategory(false),
        });
    const mappedProducts = getMappedProducts(products);
    const shouldRender = useDeferredRender('product_list');

    if (hasProductsError && !retryLoadMore) {
        return <ProductsListError />;
    }

    return shouldRender ? (
        <CategoryDetailProductsWrapper
            areProductsFetching={areProductsFetching}
            category={category}
            hasNextPage={hasNextPage}
            isLoadingMoreProducts={isLoadingMoreProducts}
            products={mappedProducts}
            retryLoadMore={retryLoadMore}
        />
    ) : (
        <CategoryDetailProductsWrapperPlaceholder category={category} products={mappedProducts} />
    );
};
