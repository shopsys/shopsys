import { TypeProductInProductListFragment } from 'graphql/requests/productLists/fragments/ProductInProductListFragment.generated';
import { TypeProductListTypeEnum } from 'graphql/types';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { usePersistStore } from 'store/usePersistStore';
import { mobileFirstSizes } from 'utils/mediaQueries';

const subscribeToResize = (onChange: () => void) => {
    window.addEventListener('resize', onChange);
    return () => window.removeEventListener('resize', onChange);
};
const getIsDesktop = () => window.innerWidth >= mobileFirstSizes.md;
const getServerIsDesktop = () => true;

const orderItems = <T extends TypeProductInProductListFragment>(uuids: string[], items: T[]) => [
    ...uuids.map((uuid) => items.find((item) => item.uuid === uuid)).filter((item) => item !== undefined),
    ...items.filter((item) => !uuids.includes(item.uuid)),
];

export const useComparisonProducts = (
    products: TypeProductInProductListFragment[],
    onMoveProduct?: (productUuid: string, afterProductUuid: string | null) => Promise<boolean>,
) => {
    const comparedProducts = useMemo(
        () => products.filter((product) => product.__typename !== 'MainVariant'),
        [products],
    );
    const isDesktop = useSyncExternalStore(subscribeToResize, getIsDesktop, getServerIsDesktop);
    const [productOrder, setProductOrder] = useState<string[]>([]);
    const latestOrder = useRef<string[]>([]);
    const pendingMoves = useRef<{ productUuid: string; afterProductUuid: string | null }[]>([]);
    const lastMovedOrder = useRef<string[]>([]);
    const savingOrder = useRef(false);
    const [parameterOrder, setParameterOrder] = useState(comparedProducts.map((product) => product.uuid));

    useEffect(() => {
        setParameterOrder((previous) => [
            ...previous.filter((uuid) => comparedProducts.some((product) => product.uuid === uuid)),
            ...comparedProducts.filter((product) => !previous.includes(product.uuid)).map((product) => product.uuid),
        ]);
    }, [comparedProducts]);

    const parameterSourceProducts = [
        ...parameterOrder
            .map((uuid) => comparedProducts.find((product) => product.uuid === uuid))
            .filter((product) => product !== undefined),
        ...comparedProducts.filter((product) => !parameterOrder.includes(product.uuid)),
    ];

    const reorderProducts = (uuids: string[]) => {
        latestOrder.current = uuids;
        setProductOrder(uuids);
    };

    const saveProductMove = async (productUuid: string) => {
        const order = latestOrder.current;
        const index = order.indexOf(productUuid);
        if (!onMoveProduct || index === -1) return;
        const afterProductUuid = order[index - 1] ?? null;
        pendingMoves.current.push({ productUuid, afterProductUuid });
        // Apply the same move to the full list, including groups hidden from the table.
        const fullOrder = savedOrder.filter((item) => item.uuid !== productUuid).map((item) => item.uuid);
        fullOrder.splice(afterProductUuid ? fullOrder.indexOf(afterProductUuid) + 1 : 0, 0, productUuid);
        lastMovedOrder.current = fullOrder;
        reorderProducts(fullOrder);
        if (savingOrder.current) return;
        savingOrder.current = true;
        try {
            for (let move = pendingMoves.current.shift(); move; move = pendingMoves.current.shift()) {
                await onMoveProduct(move.productUuid, move.afterProductUuid);
            }
            // Show the server order unless the customer started another drag meanwhile
            if (latestOrder.current === lastMovedOrder.current) {
                latestOrder.current = [];
                setProductOrder([]);
            }
        } finally {
            savingOrder.current = false;
        }
    };

    const savedOrder = savingOrder.current ? orderItems(lastMovedOrder.current, products) : products;
    const getPreviousProductUuid = (uuid: string) =>
        savedOrder[savedOrder.findIndex((item) => item.uuid === uuid) - 1]?.uuid ?? null;
    const orderedProducts = orderItems(productOrder, comparedProducts);

    const listUuid = usePersistStore((s) => s.productListUuids[TypeProductListTypeEnum.Comparison]);
    const selection = usePersistStore((s) => s.comparisonSelection);
    const updateSelection = usePersistStore((s) => s.updateComparisonSelection);
    const mobileSelection = selection?.listUuid === listUuid ? (selection?.productUuids ?? []) : [];
    const mobileProducts = mobileSelection
        .map((uuid) => comparedProducts.find((product) => product.uuid === uuid))
        .filter((product) => product !== undefined);
    orderedProducts.forEach((product) => {
        if (mobileProducts.length < 2 && !mobileProducts.some((item) => item.uuid === product.uuid)) {
            mobileProducts.push(product);
        }
    });
    const visibleProducts = isDesktop ? orderedProducts : mobileProducts;

    const selectMobileProduct = (index: number, uuid: string) => {
        if (!listUuid) return;
        updateSelection({
            listUuid,
            productUuids: mobileProducts.map((product, productIndex) => (productIndex === index ? uuid : product.uuid)),
        });
    };

    return {
        getPreviousProductUuid,
        comparedProducts,
        mobileProducts,
        visibleProducts,
        selectMobileProduct,
        reorderProducts,
        saveProductMove,
        parameterSourceProducts,
        canReorder: isDesktop && comparedProducts.length > 1,
    };
};
