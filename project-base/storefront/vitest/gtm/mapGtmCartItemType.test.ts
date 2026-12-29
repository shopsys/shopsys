import { TypeCartItemFragment } from 'graphql/requests/cart/fragments/CartItemFragment.generated';
import { TypeCartItemTypeEnum, TypeParameterTypeEnum, TypeProductTypeEnum } from 'graphql/types';
import { mapGtmCartItemType } from 'gtm/mappers/mapGtmCartItemType';
import { describe, expect, test } from 'vitest';

const cartItem = {
    __typename: 'CartItem',
    uuid: 'f2a0464a-b2d3-4d8c-8326-45d1f0a5db29',
    quantity: 2,
    type: TypeCartItemTypeEnum.Product,
    freeQuantity: 0,
    product: {
        __typename: 'Variant',
        id: 195,
        uuid: '7a97ed51-a102-49be-b395-aab7e86891b7',
        slug: '/product-variant',
        fullName: 'Product variant',
        catalogNumber: '123456',
        isInquiryType: false,
        stockQuantity: 5,
        isAllowedNegativeStock: false,
        promotionBuyQuantity: null,
        promotionFreeQuantity: null,
        availableStoresCount: null,
        vatPercent: '21',
        mainVariant: {
            slug: '/main-variant',
            reviewsSummary: {
                __typename: 'ProductReviewsSummary',
                averageRating: 4.5,
                totalCount: 2,
            },
        },
        reviewsSummary: {
            __typename: 'ProductReviewsSummary',
            averageRating: 3.5,
            totalCount: 4,
        },
        flags: [],
        mainImage: null,
        availability: {
            name: 'In stock',
        },
        price: {
            priceWithoutVat: '100',
            priceWithVat: '121',
            vatAmount: '21',
        },
        giftPrice: {
            priceWithoutVat: '0',
            priceWithVat: '0',
            vatAmount: '0',
        },
        unit: {
            name: 'pcs',
        },
        brand: {
            name: 'Brand',
        },
        categories: [{ name: 'Category' }],
        parameters: [
            {
                __typename: 'Parameter',
                uuid: 'color-parameter',
                name: 'color',
                type: TypeParameterTypeEnum.Color,
                group: null,
                unit: null,
                values: [
                    {
                        uuid: 'black-value',
                        text: 'black',
                        rgbHex: '#000000',
                        colorIcon: null,
                    },
                ],
            },
            {
                __typename: 'Parameter',
                uuid: 'size-parameter',
                name: 'size',
                type: TypeParameterTypeEnum.Checkbox,
                group: null,
                unit: {
                    __typename: 'Unit',
                    name: 'cm',
                },
                values: [
                    {
                        uuid: 'size-value',
                        text: '100x22',
                        rgbHex: null,
                        colorIcon: null,
                    },
                ],
            },
        ],
    },
} as unknown as TypeCartItemFragment;

const regularProductCartItem = {
    ...cartItem,
    product: {
        ...cartItem.product,
        __typename: 'RegularProduct',
    },
} as unknown as TypeCartItemFragment;

describe('mapGtmCartItemType', () => {
    test('should add variant parameters for variant cart items', () => {
        const result = mapGtmCartItemType(cartItem, 'https://example.com', 0);

        expect(result).toMatchObject({
            id: 195,
            name: 'Product variant',
            quantity: 2,
            listIndex: 1,
            variant: 'color: black; size: 100x22 cm',
        });
    });

    test('should map the main variant review summary for variant cart items', () => {
        const result = mapGtmCartItemType(cartItem, 'https://example.com');

        expect(result.reviewCount).toBe(2);
        expect(result.reviewValue).toBe(4.5);
    });

    test('should keep explicit quantity override', () => {
        const result = mapGtmCartItemType(cartItem, 'https://example.com', undefined, 1);

        expect(result.quantity).toBe(1);
    });

    test('should map product gifts with gift type and price', () => {
        const productGiftCartItem = {
            ...cartItem,
            type: TypeCartItemTypeEnum.ProductGift,
            product: {
                ...cartItem.product,
                giftPrice: {
                    priceWithoutVat: '80',
                    priceWithVat: '96.80',
                    vatAmount: '16.80',
                },
            },
        } as unknown as TypeCartItemFragment;

        const result = mapGtmCartItemType(productGiftCartItem, 'https://example.com');

        expect(result).toMatchObject({
            id: 'gift-195',
            sku: 'gift-123456',
            productType: 'gift',
            priceWithoutVat: 80,
            priceWithVat: 96.8,
            vatAmount: 16.8,
            variant: 'color: black; size: 100x22 cm',
        });
    });

    test('should send null for all prices of a product gift including the VAT amount when prices are hidden', () => {
        const productGiftCartItem = {
            ...cartItem,
            type: TypeCartItemTypeEnum.ProductGift,
            product: {
                ...cartItem.product,
                giftPrice: { priceWithoutVat: '***', priceWithVat: '***', vatAmount: '***' },
            },
        } as unknown as TypeCartItemFragment;

        const result = mapGtmCartItemType(productGiftCartItem, 'https://example.com');

        expect(result).toMatchObject({ priceWithoutVat: null, priceWithVat: null, vatAmount: null });
    });

    test.each([
        { productType: TypeProductTypeEnum.Basic, expectedType: 'product' },
        { productType: TypeProductTypeEnum.ElectronicGiftVoucher, expectedType: 'voucher' },
        { productType: TypeProductTypeEnum.PrintedGiftVoucher, expectedType: 'voucher' },
    ])(
        'separates purchased and gifted $productType without changing the catalog product',
        ({ productType, expectedType }) => {
            const purchasedItem = {
                ...regularProductCartItem,
                product: { ...regularProductCartItem.product, productType },
            };
            const giftItem = { ...purchasedItem, uuid: 'gift-row', type: TypeCartItemTypeEnum.ProductGift };

            const gift = mapGtmCartItemType(giftItem, 'https://example.com');
            const purchased = mapGtmCartItemType(purchasedItem, 'https://example.com');

            expect(gift).toMatchObject({ id: 'gift-195', sku: 'gift-123456', productType: 'gift', priceWithVat: 0 });
            expect(purchased).toMatchObject({ id: 195, sku: '123456', productType: expectedType, priceWithVat: 121 });
            expect(purchasedItem.product).toMatchObject({ id: 195, catalogNumber: '123456', productType });
            expect(mapGtmCartItemType(giftItem, 'https://example.com')).toEqual(gift);
        },
    );

    test('should not add variant parameters for regular product cart items', () => {
        const result = mapGtmCartItemType(regularProductCartItem, 'https://example.com');

        expect(result.variant).toBeUndefined();
    });

    test('should map the review summary for regular product cart items', () => {
        const result = mapGtmCartItemType(regularProductCartItem, 'https://example.com');

        expect(result.reviewCount).toBe(4);
        expect(result.reviewValue).toBe(3.5);
    });
});
