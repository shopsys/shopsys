import { Alert } from 'components/Basic/Alert/Alert';
import { CartIcon } from 'components/Basic/Icon/CartIcon';
import { HeartIcon } from 'components/Basic/Icon/HeartIcon';
import { TrashCanIcon } from 'components/Basic/Icon/TrashCanIcon';
import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { ProductListViewModeToggle } from 'components/Blocks/Product/ProductsList/ProductListViewModeToggle';
import { ProductsList } from 'components/Blocks/Product/ProductsList/ProductsList';
import { SkeletonModuleWishlist } from 'components/Blocks/Skeleton/SkeletonModuleWishlist';
import { Button } from 'components/Forms/Button/Button';
import { PageHero } from 'components/Layout/PageHero/PageHero';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { PaginationProvider } from 'components/providers/PaginationProvider';
import { useProductLists } from 'components/providers/ProductListsProvider';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useEffect, useRef } from 'react';
import { useSessionStore } from 'store/useSessionStore';
import { useAddProductsToCart } from 'utils/cart/useAddProductsToCart';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getWishlistPageRange } from 'utils/productLists/wishlist/getWishlistPageRange';
import { useWishlist, useWishlistPage } from 'utils/productLists/wishlist/useWishlist';
import { LOAD_MORE_QUERY_PARAMETER_NAME, PAGE_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { pushQueries } from 'utils/queryParams/pushQueries';
import { useCurrentLoadMoreQuery } from 'utils/queryParams/useCurrentLoadMoreQuery';
import { useCurrentPageQuery } from 'utils/queryParams/useCurrentPageQuery';

const RemoveAllProductsPopup = dynamic(
    () =>
        import('components/Blocks/Popup/RemoveAllProductsPopup').then((component) => component.RemoveAllProductsPopup),
    {
        ssr: false,
    },
);

type WishlistProps = {
    isInCustomerAccount?: boolean;
};

export const Wishlist: FC<WishlistProps> = ({ isInCustomerAccount = false }) => {
    const { t } = useTranslation();
    const { removeWishlist } = useWishlist();
    const { canCreateOrder } = useAuthorization();
    const { lists } = useProductLists();
    const { addProductsToCart, isAddingProductsToCart } = useAddProductsToCart(GtmProductListNameType.wishlist);
    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);
    const paginationScrollTargetRef = useRef<HTMLDivElement>(null);
    const currentPage = useCurrentPageQuery();
    const currentLoadMore = useCurrentLoadMoreQuery();
    const router = useRouter();
    const { wishlist, totalCount, page, loadMore, isProductListFetching, isLoadingMoreProducts, hasProductListError } =
        useWishlistPage(currentPage, currentLoadMore);
    const offset = getWishlistPageRange(page, loadMore).offset;
    const gridVariant = isInCustomerAccount ? 'narrow' : 'default';
    const actionButtonSize = isInCustomerAccount ? 'medium' : 'small';

    const isSkeletonVisible = isProductListFetching && totalCount === 0;
    const isWishlistEmpty = totalCount === 0 && !isProductListFetching && !hasProductListError;

    // The URL asks for a range that does not exist (anymore), e.g. after the last products were removed
    const isUrlRangeOutdated = currentPage !== page || currentLoadMore !== loadMore;
    const shouldNormalizeUrlRange =
        !isProductListFetching && !isLoadingMoreProducts && !hasProductListError && isUrlRangeOutdated;

    useEffect(() => {
        if (shouldNormalizeUrlRange) {
            pushQueries(router, {
                ...router.query,
                [PAGE_QUERY_PARAMETER_NAME]: page > 1 ? page.toString() : undefined,
                [LOAD_MORE_QUERY_PARAMETER_NAME]: undefined,
            });
        }
    }, [shouldNormalizeUrlRange, page, router]);

    const handleRemoveAllClick = () => {
        updatePortalContent(
            <RemoveAllProductsPopup
                description={t('All products in wishlist will be removed ({{ productCount }} in total).', {
                    productCount: totalCount,
                })}
                removeAllHandler={removeWishlist}
            />,
        );
    };

    const handleAddAllToCartClick = () => addProductsToCart(lists.WISHLIST.summary?.productUuids ?? []);

    if (isSkeletonVisible) {
        return <SkeletonModuleWishlist isInCustomerAccount={isInCustomerAccount} />;
    }

    if (isWishlistEmpty) {
        return (
            <PageHero
                actionHref="/"
                actionSkeletonType="homepage"
                actionTitle={t('Discover our products')}
                icon={HeartIcon}
                title={t('Wishlist')}
                description={t(
                    'Your wishlist is feeling empty! Add products you love so you can easily find them here later.',
                )}
            />
        );
    }

    const productCount = (
        <div className="font-secondary text-input-placeholder-default text-xs">
            {totalCount} {t('products count', { count: totalCount })}
        </div>
    );

    const removeAllButton = (
        <Button
            aria-label={t('Remove all product from wishlist', { ns: 'accessibility' })}
            size={actionButtonSize}
            title={t('Remove all from wishlist')}
            variant="tertiary"
            onClick={handleRemoveAllClick}
        >
            <TrashCanIcon className="size-4" />
            {t('Remove all')}
        </Button>
    );

    const addAllToCartButton = canCreateOrder && (
        <Button disabled={isAddingProductsToCart} size={actionButtonSize} onClick={handleAddAllToCartClick}>
            <CartIcon className="size-4" />
            {t('Add all to cart')}
        </Button>
    );

    // In the customer account, the page hero introduces the wishlist and carries its actions
    const customerAccountHeader = (
        <>
            <PageHero
                description={t('Products you have saved for later.')}
                icon={HeartIcon}
                title={t('Wishlist')}
                actions={
                    <>
                        {addAllToCartButton}
                        {removeAllButton}
                    </>
                }
            />

            <div className="mt-5 mb-4 flex items-center justify-between gap-2">
                {productCount}
                <ProductListViewModeToggle />
            </div>
        </>
    );

    const standaloneHeader = (
        <div className="mb-4 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h1>{t('Wishlist')}</h1>
                <div className="flex items-center gap-2">
                    {removeAllButton}
                    {addAllToCartButton}
                </div>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
                {productCount}
                <ProductListViewModeToggle />
            </div>
        </div>
    );

    return (
        <>
            {totalCount > 0 && (
                <div className="scroll-mt-fixed-header" ref={paginationScrollTargetRef}>
                    {isInCustomerAccount ? customerAccountHeader : standaloneHeader}

                    <PaginationProvider paginationScrollTargetRef={paginationScrollTargetRef}>
                        <ProductsList
                            areProductsFetching={isProductListFetching}
                            gridVariant={gridVariant}
                            gtmMessageOrigin={GtmMessageOriginType.other}
                            gtmProductListName={GtmProductListNameType.wishlist}
                            isLoadingMoreProducts={isLoadingMoreProducts}
                            totalCount={totalCount}
                            products={wishlist?.products}
                        />

                        {!hasProductListError && (
                            <Pagination
                                isWithLoadMore
                                hasNextPage={offset + (wishlist?.products.length ?? 0) < totalCount}
                                totalCount={totalCount}
                            />
                        )}
                    </PaginationProvider>
                </div>
            )}

            {hasProductListError && (
                <Alert title={t('Something went wrong.')} variant="error">
                    {t('Please try again later or contact us.')}
                </Alert>
            )}
        </>
    );
};
