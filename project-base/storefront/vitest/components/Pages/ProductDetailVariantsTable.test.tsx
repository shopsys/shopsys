import { fireEvent, screen, within } from '@testing-library/react';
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

vi.mock('components/Basic/Image/Image', () => ({
    Image: () => null,
}));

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

vi.mock('next/router', () => ({ useRouter: () => ({ push: vi.fn() }) }));

vi.mock('utils/queryParams/useCurrentFilterQuery', () => ({
    useCurrentFilterQuery: () => null,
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
    flags: [],
    additionalServices: [],
} as unknown as TypeMainVariantDetailFragment['variants'][number];

describe('ProductVariantsTable', () => {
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

    test("shows each variant's own flags in its row", () => {
        const saleFlag = { __typename: 'Flag' as const, uuid: 'sale-flag', name: 'Sale', rgbColor: '#ff0000' };
        const newFlag = { __typename: 'Flag' as const, uuid: 'new-flag', name: 'New', rgbColor: '#00ff00' };
        const variants = [
            { ...variant, uuid: 'sale-variant', catalogNumber: 'V1', fullName: 'Sale variant', flags: [saleFlag] },
            { ...variant, uuid: 'new-variant', catalogNumber: 'V2', fullName: 'New variant', flags: [newFlag] },
            { ...variant, uuid: 'unflagged-variant', catalogNumber: 'V3', fullName: 'Unflagged variant', flags: [] },
        ];

        render(<ProductVariantsTable deliveryOptionsProducts={[]} variants={variants} />);

        const [saleVariantRow, newVariantRow, unflaggedVariantRow] = screen
            .getAllByRole('listitem')
            .map((row) => within(row));

        expect(saleVariantRow.getByText('Sale variant')).toBeInTheDocument();
        expect(saleVariantRow.getByText('Sale')).toBeInTheDocument();
        expect(saleVariantRow.queryByText('New')).not.toBeInTheDocument();
        expect(newVariantRow.getByText('New')).toBeInTheDocument();
        expect(newVariantRow.queryByText('Sale')).not.toBeInTheDocument();
        expect(unflaggedVariantRow.queryByText('Sale')).not.toBeInTheDocument();
        expect(unflaggedVariantRow.queryByText('New')).not.toBeInTheDocument();
    });

    test('targets the concrete variant when adding it to comparison or wishlist', () => {
        render(<ProductVariantsTable deliveryOptionsProducts={[variant]} variants={[variant]} />);

        fireEvent.click(screen.getByRole('button', { name: /Add to comparison/ }));
        fireEvent.click(screen.getByRole('button', { name: /Add to wishlist/ }));

        expect(comparisonToggle).toHaveBeenCalledWith(variant, GtmProductListNameType.product_detail_variants_table, 0);
        expect(wishlistToggle).toHaveBeenCalledWith(variant, GtmProductListNameType.product_detail_variants_table, 0);
    });
});
