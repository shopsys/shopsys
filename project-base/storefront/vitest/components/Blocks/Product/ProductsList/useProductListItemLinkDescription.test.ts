import { renderHook } from '@testing-library/react';
import { useProductListItemLinkDescription } from 'components/Blocks/Product/ProductsList/useProductListItemLinkDescription';
import type { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { describe, expect, test } from 'vitest';

type ProductOverrides = {
    isInquiryType?: boolean;
    isMainVariant?: boolean;
    isSellingDenied?: boolean;
    priceWithVat?: string;
};

const createProduct = ({
    isInquiryType = false,
    isMainVariant = false,
    isSellingDenied = false,
    priceWithVat = '100',
}: ProductOverrides = {}) =>
    ({
        isInquiryType,
        isMainVariant,
        isSellingDenied,
        price: { priceWithVat },
    }) as TypeListedProductFragment;

describe('useProductListItemLinkDescription', () => {
    test('describes the product link with every rendered product detail', () => {
        const { result } = renderHook(() => useProductListItemLinkDescription(createProduct(), true));

        expect(result.current.productLinkAriaDescribedBy).toBe(
            `${result.current.priceDescriptionId} ${result.current.availabilityDescriptionId}`,
        );
    });

    test('describes the product link without the availability when the card does not show it', () => {
        const { result } = renderHook(() => useProductListItemLinkDescription(createProduct(), false));

        expect(result.current.productLinkAriaDescribedBy).toBe(result.current.priceDescriptionId);
    });

    test('describes the product link without the price of a main variant that cannot be bought', () => {
        const { result } = renderHook(() =>
            useProductListItemLinkDescription(createProduct({ isMainVariant: true, isSellingDenied: true }), true),
        );

        expect(result.current.productLinkAriaDescribedBy).toBeUndefined();
    });

    test('omits descriptions which have no rendered content', () => {
        const { result } = renderHook(() =>
            useProductListItemLinkDescription(createProduct({ isInquiryType: true, priceWithVat: '***' }), true),
        );

        expect(result.current.productLinkAriaDescribedBy).toBeUndefined();
    });
});
