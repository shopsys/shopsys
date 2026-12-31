import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { DocumentNode } from 'graphql';
import { TypeListedProductConnectionFragment } from 'graphql/requests/products/fragments/ListedProductConnectionFragment.generated';
import {
    TypeBrandProductsQuery,
    TypeBrandProductsQueryVariables,
} from 'graphql/requests/products/queries/BrandProductsQuery.generated';
import {
    TypeCategoryProductsQuery,
    TypeCategoryProductsQueryVariables,
} from 'graphql/requests/products/queries/CategoryProductsQuery.generated';
import {
    TypeFlagProductsQuery,
    TypeFlagProductsQueryVariables,
} from 'graphql/requests/products/queries/FlagProductsQuery.generated';
import { useRouter } from 'next/router';
import { useEffect, useReducer, useRef, useState } from 'react';
import { useClient, useQuery } from 'urql';
import { mapParametersFilter } from 'utils/filterOptions/mapParametersFilter';
import { getSlugFromUrl } from 'utils/parsing/getSlugFromUrl';
import { useCurrentFilterQuery } from 'utils/queryParams/useCurrentFilterQuery';
import { useCurrentLoadMoreQuery } from 'utils/queryParams/useCurrentLoadMoreQuery';
import { useCurrentPageQuery } from 'utils/queryParams/useCurrentPageQuery';
import { useCurrentSortQuery } from 'utils/queryParams/useCurrentSortQuery';
import { calculatePageSize } from './calculatePageSize';
import { getPageSizeInfo } from './getPageSizeInfo';
import { getPreviousProductsFromCache } from './getPreviousProductsFromCache';
import { hasReadAllItemsFromCache } from './hasReadAllItemsFromCache';
import { mergeItemEdges } from './mergeItemEdges';
import { readProductsFromCache } from './readProductsFromCache';

type ProductsQueryData = TypeCategoryProductsQuery | TypeBrandProductsQuery | TypeFlagProductsQuery;
type ProductsQueryVariables =
    TypeCategoryProductsQueryVariables | TypeFlagProductsQueryVariables | TypeBrandProductsQueryVariables;

export const useProductsData = (
    queryDocument: DocumentNode,
    totalProductCount: number,
    additionalParams?: {
        shouldAbortFetchingProducts: boolean;
        abortedFetchCallback: () => void;
    },
) => {
    const client = useClient();
    const { asPath } = useRouter();
    const currentPage = useCurrentPageQuery();
    const currentFilter = useCurrentFilterQuery();
    const currentSort = useCurrentSortQuery();
    const currentLoadMore = useCurrentLoadMoreQuery();
    const urlSlug = getSlugFromUrl(asPath);
    const mappedFilter = mapParametersFilter(currentFilter);
    const currentFilterSerialized = JSON.stringify(currentFilter);
    const shouldAbortFetchingProducts = additionalParams?.shouldAbortFetchingProducts ?? false;

    const latestRequestIdRef = useRef(0);
    const loadedMoreCountRef = useRef(currentLoadMore);
    const previousPageRef = useRef(currentPage);
    const initialPageSizeRef = useRef(calculatePageSize(currentLoadMore));
    const abortedFetchCallbackRef = useRef<(() => void) | undefined>(additionalParams?.abortedFetchCallback);
    const hasHandledAbortRef = useRef(false);
    const totalProductCountRef = useRef(totalProductCount);
    totalProductCountRef.current = totalProductCount;

    // The React query hook safely consumes SSR data even when shared entities update other subscribers.
    const [{ data: initialProductsData }] = useQuery<ProductsQueryData, ProductsQueryVariables>({
        query: queryDocument,
        variables: {
            urlSlug,
            orderingMode: currentSort,
            filter: mappedFilter,
            endCursor: getEndCursor(currentPage),
            pageSize: initialPageSizeRef.current,
        },
    });
    const [productsData, setProductsData] = useState<ReturnType<typeof readProductsFromCache>>(() => ({
        products: initialProductsData?.products?.edges,
        hasNextPage: !!initialProductsData?.products?.pageInfo.hasNextPage,
    }));

    const [hasProductsError, setHasProductsError] = useState(false);
    const [retryCount, retryLoadMore] = useReducer((count: number) => count + 1, 0);
    const [areProductsFetching, setAreProductsFetching] = useState(!productsData.products);
    const [isLoadingMoreProducts, setIsLoadingMoreProducts] = useState(false);

    useEffect(() => {
        abortedFetchCallbackRef.current = additionalParams?.abortedFetchCallback;
    }, [additionalParams?.abortedFetchCallback]);

    useEffect(() => {
        if (shouldAbortFetchingProducts) {
            if (!hasHandledAbortRef.current) {
                hasHandledAbortRef.current = true;
                abortedFetchCallbackRef.current?.();
            }

            return;
        }

        hasHandledAbortRef.current = false;
        // An SEO redirect skips this effect's fetch and still needs the pending response.
        const requestId = ++latestRequestIdRef.current;
        setHasProductsError(false);

        if (previousPageRef.current !== currentPage) {
            previousPageRef.current = currentPage;
            initialPageSizeRef.current = DEFAULT_PAGE_SIZE;
        }

        const previousProductsFromCache = getPreviousProductsFromCache(
            queryDocument,
            client,
            urlSlug,
            currentSort,
            mappedFilter,
            DEFAULT_PAGE_SIZE,
            initialPageSizeRef.current,
            currentPage,
            currentLoadMore,
            readProductsFromCache,
        );

        if (
            hasReadAllItemsFromCache(
                previousProductsFromCache?.length,
                currentLoadMore,
                currentPage,
                totalProductCountRef.current,
            )
        ) {
            loadedMoreCountRef.current = currentLoadMore;
            setProductsData({
                products: previousProductsFromCache,
                hasNextPage: (currentPage + currentLoadMore) * DEFAULT_PAGE_SIZE < totalProductCountRef.current,
            });
            setAreProductsFetching(false);
            setIsLoadingMoreProducts(false);

            return;
        }

        const { pageSize, isMoreThanOnePage } = getPageSizeInfo(!!previousProductsFromCache, currentLoadMore);
        const endCursor = getEndCursor(currentPage, isMoreThanOnePage ? undefined : currentLoadMore);

        const isLoadMore = currentLoadMore > loadedMoreCountRef.current;
        setAreProductsFetching(!isLoadMore);
        setIsLoadingMoreProducts(isLoadMore);

        const fetchProducts = async () => {
            const productsResponse = await client
                .query<ProductsQueryData, ProductsQueryVariables>(queryDocument, {
                    endCursor,
                    filter: mappedFilter,
                    orderingMode: currentSort,
                    urlSlug,
                    pageSize,
                })
                .toPromise();

            if (requestId !== latestRequestIdRef.current) {
                return;
            }

            setAreProductsFetching(false);
            setIsLoadingMoreProducts(false);

            if (!productsResponse.data?.products) {
                setHasProductsError(true);
                if (!isLoadMore) {
                    setProductsData({ products: undefined, hasNextPage: false });
                }

                return;
            }

            loadedMoreCountRef.current = currentLoadMore;
            setProductsData({
                products: mergeItemEdges(
                    previousProductsFromCache,
                    productsResponse.data.products.edges,
                ) as TypeListedProductConnectionFragment['edges'],
                hasNextPage: productsResponse.data.products.pageInfo.hasNextPage,
            });
        };

        fetchProducts();

        // The dependency array is carefully curated to prevent redundant re-fetches.
        // `mappedFilter` is intentionally excluded — it creates a new reference each render, so we track filter changes via `currentFilterSerialized` instead.
        // `totalProductCount` is tracked via ref for the same reason (category detail query updates the count without needing a re-fetch).
    }, [
        urlSlug,
        currentSort,
        currentFilterSerialized,
        currentPage,
        currentLoadMore,
        queryDocument,
        client,
        retryCount,
    ]);

    return {
        ...productsData,
        areProductsFetching,
        isLoadingMoreProducts,
        hasProductsError,
        retryLoadMore: hasProductsError && productsData.products ? retryLoadMore : undefined,
    };
};
