import { fireEvent, screen } from '@testing-library/react';
import { ProductVariantsTable } from 'components/Pages/ProductDetail/ProductDetailVariantsTable';
import { TypeMainVariantDetailFragment } from 'graphql/requests/products/fragments/MainVariantDetailFragment.generated';
import { TypeAvailabilityStatusEnum, TypeProductTypeEnum } from 'graphql/types';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { PropsWithChildren } from 'react';
import { describe, expect, test, vi } from 'vitest';

import { renderWithTooltipProvider as render } from '../../helpers/renderWithTooltipProvider';

const comparisonToggle = vi.hoisted(() => vi.fn());
const wishlistToggle = vi.hoisted(() => vi.fn());
vi.mock('utils/productLists/comparison/useComparison', () => ({
    useComparison: () => ({ isProductInComparison: () => false, toggleProductInComparison: comparisonToggle }),
}));
vi.mock('utils/productLists/wishlist/useWishlist', () => ({
    useWishlist: () => ({ isProductInWishlist: () => false, toggleProductInWishlist: wishlistToggle }),
}));

const openDeliveryOptionsPopupMock = vi.hoisted(() => vi.fn());

vi.mock('components/Blocks/Popup/DeliveryOptionsPopup/useOpenDeliveryOptionsPopup', () => ({
    useOpenDeliveryOptionsPopup: () => openDeliveryOptionsPopupMock,
}));

vi.mock('components/Blocks/Product/AdditionalServices/AdditionalServices', () => ({
    AdditionalServices: () => null,
}));

vi.mock('components/Blocks/Product/ProductAction', () => ({
    ProductAction: () => null,
}));

vi.mock('components/Blocks/Product/ProductPrice', () => ({
    ProductPrice: () => null,
}));

vi.mock('components/Blocks/Product/Watchdog/WatchDogButton', () => ({
    WatchDogButton: () => null,
}));

vi.mock('utils/product/showWatchdogButton', () => ({
    showWatchdogButton: () => false,
}));

vi.mock('components/Layout/Webline/Webline', () => ({
    Webline: ({ children }: PropsWithChildren) => <div>{children}</div>,
}));

vi.mock('utils/cart/useProductAdditionalServices', () => ({
    useProductAdditionalServices: () => ({
        selectedServiceUuids: [],
        onToggleService: vi.fn(),
        persistPendingServicesAfterAddToCart: vi.fn(),
        isSettingAdditionalServices: false,
        cartItemQuantity: undefined,
    }),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options?: { count?: number }) =>
            key
                .replace('{{ count }}', String(options?.count))
                .replace('stores', options?.count === 1 ? 'store' : 'stores'),
    }),
}));

const variant = {
    uuid: '00000000-0000-0000-0000-000000000001',
    catalogNumber: '123456',
    fullName: 'Test variant',
    mainImage: null,
    isCurrentlyOutOfStock: false,
    isMainVariant: false,
    isSellingDenied: false,
    isInquiryType: false,
    isVisible: true,
    productType: TypeProductTypeEnum.Basic,
    availability: {
        name: 'In stock',
        status: TypeAvailabilityStatusEnum.InStock,
    },
    availableStoresCount: 1,
    price: {
        priceWithVat: '100',
    },
    unit: {
        name: 'pcs',
    },
    additionalServices: [],
} as unknown as TypeMainVariantDetailFragment['variants'][number];

describe('ProductVariantsTable', () => {
    test('loads variant images lazily, because eager ones slow down the first paint of the page', () => {
        const variantWithImage = {
            ...variant,
            mainImage: { __typename: 'Image' as const, name: 'Test variant', url: 'https://cdn.test/variant.png' },
        };

        render(<ProductVariantsTable deliveryOptionsProducts={[]} variants={[variantWithImage]} />);

        const variantImage = screen.getByRole('img', { name: /Test variant/ });
        expect(variantImage).toHaveAttribute('loading', 'lazy');
        expect(variantImage).not.toHaveAttribute('fetchpriority', 'high');
    });

    test('opens delivery options with the clicked variant preselected', () => {
        render(<ProductVariantsTable deliveryOptionsProducts={[variant]} variants={[variant]} />);

        fireEvent.click(screen.getByRole('button', { name: /In stock/ }));

        expect(openDeliveryOptionsPopupMock).toHaveBeenCalledWith([variant], variant.uuid);
    });

    test('shows underlined stock details for a clickable variant', () => {
        render(<ProductVariantsTable deliveryOptionsProducts={[variant]} variants={[variant]} />);

        expect(screen.getByText(/Ready to ship.*1 store/)).toHaveClass('underline');
    });

    test('keeps availability non-interactive for a variant delivered by email', () => {
        const electronicGiftVoucherVariant = {
            ...variant,
            productType: TypeProductTypeEnum.ElectronicGiftVoucher,
            availability: {
                __typename: 'Availability' as const,
                name: 'Sent by email after payment',
                status: TypeAvailabilityStatusEnum.Digital,
            },
            availableStoresCount: null,
        };

        render(<ProductVariantsTable deliveryOptionsProducts={[]} variants={[electronicGiftVoucherVariant]} />);

        expect(screen.getByText('Sent by email after payment')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Sent by email/ })).not.toBeInTheDocument();
    });

    test('keeps availability non-interactive for an unsellable variant', () => {
        const unsellableVariant = { ...variant, isCurrentlyOutOfStock: true };

        render(<ProductVariantsTable deliveryOptionsProducts={[]} variants={[unsellableVariant]} />);

        expect(screen.getByText('In stock')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /In stock/ })).not.toBeInTheDocument();
    });
    test('targets the concrete variant when adding it to comparison or wishlist', () => {
        render(<ProductVariantsTable deliveryOptionsProducts={[variant]} variants={[variant]} />);

        fireEvent.click(screen.getByRole('button', { name: /Add to comparison/ }));
        fireEvent.click(screen.getByRole('button', { name: /Add to wishlist/ }));

        expect(comparisonToggle).toHaveBeenCalledWith(variant, GtmProductListNameType.product_detail_variants_table, 0);
        expect(wishlistToggle).toHaveBeenCalledWith(variant, GtmProductListNameType.product_detail_variants_table, 0);
    });
});
