import {
    COMPARISON_UNDO_TOAST_ID,
    ProductComparisonUndoAction,
} from 'components/Pages/ProductComparison/ProductComparisonUndoAction';
import { TypeProductInProductListFragment } from 'graphql/requests/productLists/fragments/ProductInProductListFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useGtmSliderProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmSliderProductListViewEvent';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { useSessionStore } from 'store/useSessionStore';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useComparison, useComparisonDetails } from 'utils/productLists/comparison/useComparison';
import { showErrorMessage } from 'utils/toasts/showErrorMessage';
import { showSuccessMessage } from 'utils/toasts/showSuccessMessage';
import { useLatest } from 'utils/ui/useLatest';

const RemoveAllProductsPopup = dynamic(
    () =>
        import('components/Blocks/Popup/RemoveAllProductsPopup').then((component) => component.RemoveAllProductsPopup),
    { ssr: false },
);

export const useComparisonPage = () => {
    const { t } = useTranslation();
    const emptyStateRef = useRef<HTMLDivElement>(null);
    const focusEmptyStateAfterRemoval = useRef(false);
    const removedProducts = useRef(
        new Map<string, { product: TypeProductInProductListFragment; previousProductUuid: string | null }>(),
    );
    const [restoringProduct, setRestoringProduct] = useState<{
        uuid: string;
        previousProductUuid: string | null;
    } | null>(null);
    const {
        comparisonSummary,
        removeComparison,
        toggleProductInComparison,
        getCachedSummary,
        restoreProductInComparison,
        moveProductInComparison,
    } = useComparison({
        beforeProductRemove: (uuid, order) => {
            // The preceding move is committed before the queued removal, even if React still shows older query data.
            const removal = removedProducts.current.get(uuid);
            const index = order.indexOf(uuid);
            if (removal && index >= 0) removal.index = index;
        },
        onProductRemoved: handleProductRemoved,
        onProductRemoveError: (uuid) => removedProducts.current.delete(uuid),
        showAddSuccessMessage: false,
    });
    const { comparison, isProductListFetching, hasProductListError } = useComparisonDetails();
    const latestComparisonActions = useLatest({ restoreProductInComparison, getCachedSummary });

    useEffect(
        () => () => {
            toast.dismiss(COMPARISON_UNDO_TOAST_ID);
        },
        [],
    );

    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);
    const products = useMemo(() => {
        const items = comparison?.products ?? [];
        const restoredProduct = restoringProduct && items.find((item) => item.uuid === restoringProduct.uuid);
        if (!restoredProduct || !restoringProduct) return items;

        // Adding and reordering are separate requests; hide the intermediate server order.
        const ordered = items.filter((item) => item.uuid !== restoredProduct.uuid);
        ordered.splice(
            ordered.findIndex((item) => item.uuid === restoringProduct.previousProductUuid) + 1,
            0,
            restoredProduct,
        );
        return ordered;
    }, [comparison?.products, restoringProduct]);

    useEffect(() => {
        if (!products.length && focusEmptyStateAfterRemoval.current) {
            focusEmptyStateAfterRemoval.current = false;
            if (document.activeElement === document.body) {
                emptyStateRef.current?.focus();
            }
        }
    }, [products.length]);

    useGtmSliderProductListViewEvent(comparison?.products, GtmProductListNameType.product_comparison_page);

    async function undoRemoval(
        product: TypeProductInProductListFragment,
        previousProductUuid: string | null,
    ): Promise<boolean> {
        setRestoringProduct({ uuid: product.uuid, previousProductUuid });
        try {
            const actions = latestComparisonActions.current;
            const cachedList = actions.getCachedSummary();
            const list = cachedList?.productUuids.includes(product.uuid)
                ? cachedList
                : await actions.restoreProductInComparison(product);
            if (!list) return false;
            // The added product lands on top; move it back after the product that preceded it
            return previousProductUuid && list.productUuids.includes(previousProductUuid)
                ? await moveProduct(product.uuid, previousProductUuid, list.uuid)
                : true;
        } finally {
            setRestoringProduct(null);
        }
    }

    function handleProductRemoved(productUuid: string): void {
        const removedProduct = removedProducts.current.get(productUuid);
        removedProducts.current.delete(productUuid);
        const index = products.findIndex((item) => item.uuid === productUuid);
        const product = removedProduct?.product ?? products[index];
        const previousProductUuid = removedProduct
            ? removedProduct.previousProductUuid
            : (products[index - 1]?.uuid ?? null);
        if (product?.__typename === 'MainVariant') {
            showSuccessMessage(t('{{ productName }} was removed from comparison.', { productName: product.fullName }));
            return;
        }
        if (product) {
            showSuccessMessage(t('{{ productName }} was removed from comparison.', { productName: product.fullName }), {
                toastId: COMPARISON_UNDO_TOAST_ID,
                autoClose: 10000,
                updateExisting: true,
                action: (
                    <ProductComparisonUndoAction
                        key={product.uuid}
                        onUndo={() => undoRemoval(product, previousProductUuid)}
                    />
                ),
            });
        }
    }

    const handleRemove = (product: TypeProductInProductListFragment, previousProductUuid: string | null = null) => {
        focusEmptyStateAfterRemoval.current =
            products.length === 1 &&
            !!document.activeElement?.closest('[data-comparison-product], [data-comparison-variant-group]');
        removedProducts.current.set(product.uuid, { product, previousProductUuid });
        toggleProductInComparison(
            product,
            GtmProductListNameType.product_comparison_page,
            products.findIndex((item) => item.uuid === product.uuid),
        );
    };

    const handleRemoveAll = () => {
        updatePortalContent(
            <RemoveAllProductsPopup
                description={t('All products in comparison will be removed ({{ productCount }} in total).', {
                    productCount: products.length,
                })}
                removeAllHandler={removeComparison}
            />,
        );
    };

    const moveProduct = async (
        productUuid: string,
        afterProductUuid: string | null,
        listUuid = comparison?.uuid,
    ): Promise<boolean> => {
        if (!listUuid) return false;
        try {
            if (await moveProductInComparison(productUuid, afterProductUuid, listUuid)) return true;
        } catch {
            // Network failures must restore the last confirmed order as well.
        }
        showErrorMessage(t('Unable to save product order.'));
        return false;
    };

    return {
        moveProduct,
        products,
        isLoading: isProductListFetching && !comparison,
        // A failed refresh keeps the confirmed comparison, but products missing from it must not disappear silently
        hasProductListError:
            hasProductListError &&
            (!comparison || comparison.products.length < (comparisonSummary?.products.totalCount ?? 0)),
        emptyStateRef,
        handleRemove,
        handleRemoveAll,
    };
};
