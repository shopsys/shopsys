import { render, screen, within } from '@testing-library/react';
import { ProductVariantsTable } from 'components/Pages/ProductDetail/ProductDetailVariantsTable';
import { TypeMainVariantDetailFragment } from 'graphql/requests/products/fragments/MainVariantDetailFragment.generated';
import { TypeAvailabilityStatusEnum, TypeProductTypeEnum } from 'graphql/types';
import { describe, expect, test, vi } from 'vitest';

vi.mock('components/Basic/Image/Image', () => ({
    Image: () => null,
}));

vi.mock('components/Blocks/Popup/DeliveryOptionsPopup/useOpenDeliveryOptionsPopup', () => ({
    useOpenDeliveryOptionsPopup: () => vi.fn(),
}));

vi.mock('components/Blocks/Product/AdditionalServices/AdditionalServices', () => ({
    AdditionalServices: () => null,
}));

vi.mock('components/Blocks/Product/ProductAction', () => ({
    ProductAction: () => null,
}));

vi.mock('components/Blocks/Product/ProductAvailability', () => ({
    ProductAvailability: () => null,
}));

vi.mock('components/Blocks/Product/ProductPrice', () => ({
    ProductPrice: () => null,
}));

vi.mock('components/Blocks/Product/ProductsList/ProductListItemActions', () => ({
    ProductListItemButtons: () => null,
}));

vi.mock('next/router', () => ({ useRouter: () => ({ push: vi.fn() }) }));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: { defaultProductFiltersMap: { flags: Set<string> } }) => unknown) =>
        selector({ defaultProductFiltersMap: { flags: new Set() } }),
}));

vi.mock('utils/cart/useProductAdditionalServices', () => ({
    useProductAdditionalServices: () => ({
        selectedServiceUuids: [],
        onToggleService: vi.fn(),
        persistPendingServicesAfterAddToCart: vi.fn(),
        isSettingAdditionalServices: false,
        cartItemQuantity: 0,
    }),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

vi.mock('utils/productLists/comparison/useComparison', () => ({
    useComparison: () => ({ isProductInComparison: () => false, toggleProductInComparison: vi.fn() }),
}));

vi.mock('utils/productLists/wishlist/useWishlist', () => ({
    useWishlist: () => ({ isProductInWishlist: () => false, toggleProductInWishlist: vi.fn() }),
}));

vi.mock('utils/queryParams/useCurrentFilterQuery', () => ({
    useCurrentFilterQuery: () => null,
}));

type ProductVariant = TypeMainVariantDetailFragment['variants'][number];

const saleFlag = {
    __typename: 'Flag',
    uuid: 'a1b9c3f0-0000-4000-8000-000000000001',
    name: 'Sale',
    rgbColor: '#ff0000',
} as const;
const newFlag = {
    __typename: 'Flag',
    uuid: 'a1b9c3f0-0000-4000-8000-000000000002',
    name: 'New',
    rgbColor: '#00ff00',
} as const;

const createVariant = (catalogNumber: string, flags: ProductVariant['flags']): ProductVariant => ({
    __typename: 'Variant',
    id: Number(catalogNumber.replace(/\D/g, '')),
    uuid: `uuid-${catalogNumber}`,
    slug: `/variant-${catalogNumber}`,
    fullName: `Variant ${catalogNumber}`,
    mainCategory: { name: 'Main category' },
    stockQuantity: 10,
    isAllowedNegativeStock: false,
    isSellingDenied: false,
    isCurrentlyOutOfStock: false,
    flags,
    mainImage: null,
    price: {
        __typename: 'ProductPrice',
        priceWithVat: '121',
        priceWithoutVat: '100',
        vatAmount: '21',
        isPriceFrom: false,
        percentageDiscount: null,
        basicPrice: { __typename: 'Price', priceWithVat: '121' },
    },
    expectedRestockingDate: null,
    availability: { __typename: 'Availability', name: 'In stock', status: TypeAvailabilityStatusEnum.InStock },
    availableStoresCount: 1,
    isPersonalPickupOnly: false,
    catalogNumber,
    brand: null,
    categories: [],
    isMainVariant: false,
    isInquiryType: false,
    reviewsSummary: null,
    productType: TypeProductTypeEnum.Basic,
    unit: { __typename: 'Unit', name: 'pcs' },
    mainVariant: { __typename: 'MainVariant', reviewsSummary: null },
    additionalServices: [],
});

describe('ProductVariantsTable', () => {
    test("shows each variant's own flags in its row", () => {
        const variants = [createVariant('V1', [saleFlag]), createVariant('V2', [newFlag]), createVariant('V3', [])];

        render(<ProductVariantsTable deliveryOptionsProducts={[]} variants={variants} />);

        const [saleVariantRow, newVariantRow, unflaggedVariantRow] = screen
            .getAllByRole('listitem')
            .map((row) => within(row));

        expect(saleVariantRow.getByText('Variant V1')).toBeInTheDocument();
        expect(saleVariantRow.getByText('Sale')).toBeInTheDocument();
        expect(saleVariantRow.queryByText('New')).not.toBeInTheDocument();
        expect(newVariantRow.getByText('New')).toBeInTheDocument();
        expect(newVariantRow.queryByText('Sale')).not.toBeInTheDocument();
        expect(unflaggedVariantRow.queryByText('Sale')).not.toBeInTheDocument();
        expect(unflaggedVariantRow.queryByText('New')).not.toBeInTheDocument();
    });
});
