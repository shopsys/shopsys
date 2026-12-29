import { TypeCartItemFragment } from 'graphql/requests/cart/fragments/CartItemFragment.generated';
import { TypeAvailabilityStatusEnum, TypeCartItemTypeEnum, TypeProductTypeEnum } from 'graphql/types';
import { getGtmCreateOrderEventOrderPart } from 'gtm/factories/getGtmCreateOrderEvent';
import { getGtmReviewConsents } from 'gtm/utils/getGtmReviewConsents';
import { describe, expect, test } from 'vitest';

const domainConfig = {
    currencyCode: 'EUR',
    url: 'https://example.com',
} as any;

const payment = {
    name: 'Credit card',
    price: {
        priceWithoutVat: '10.00',
        priceWithVat: '12.10',
    },
} as any;

const cart = {
    totalPrice: {
        priceWithoutVat: '114.00',
        priceWithVat: '137.94',
        vatAmount: '23.94',
    },
    totalItemsPrice: {
        priceWithoutVat: '100.00',
        priceWithVat: '121.00',
        vatAmount: '21.00',
    },
    totalDiscountPrice: {
        priceWithoutVat: '5.00',
        priceWithVat: '5.00',
    },
    transport: {
        name: 'Packetery',
        price: {
            priceWithoutVat: '4.00',
            priceWithVat: '4.84',
        },
    },
    giftVouchers: [],
    items: [],
} as any;

describe('getGtmCreateOrderEventOrderPart', () => {
    test('keeps purchased and gifted copies of the same voucher distinct in the order', () => {
        const purchasedItem = {
            uuid: 'purchased-voucher',
            type: TypeCartItemTypeEnum.Product,
            quantity: 1,
            additionalServices: [],
            product: {
                __typename: 'RegularProduct',
                id: 72,
                catalogNumber: 'VOUCHER-72',
                productType: TypeProductTypeEnum.ElectronicGiftVoucher,
                slug: '/voucher',
                flags: [],
                availability: { status: TypeAvailabilityStatusEnum.InStock },
                price: { priceWithoutVat: '4', priceWithVat: '4.84', vatAmount: '0.84' },
                giftPrice: { priceWithoutVat: '0.96', priceWithVat: '1.16', vatAmount: '0.20' },
            },
        } as unknown as TypeCartItemFragment;
        const giftItem = { ...purchasedItem, uuid: 'gift-voucher', type: TypeCartItemTypeEnum.ProductGift };

        const result = getGtmCreateOrderEventOrderPart(
            { ...cart, items: [purchasedItem, giftItem] },
            payment,
            [],
            '202600001',
            undefined,
            domainConfig,
            null,
        );

        expect(result.products).toEqual([
            expect.objectContaining({
                id: 72,
                sku: 'VOUCHER-72',
                productType: 'voucher',
                quantity: 1,
                priceWithVat: 4.84,
            }),
            expect.objectContaining({
                id: 'gift-72',
                sku: 'gift-VOUCHER-72',
                productType: 'gift',
                quantity: 1,
                priceWithVat: 1.16,
            }),
        ]);
    });

    test('reports a gift shared by several products once with the summed quantity', () => {
        const createItem = (uuid: string, type: TypeCartItemTypeEnum, productId: number, quantity: number) =>
            ({
                uuid,
                type,
                quantity,
                additionalServices: [],
                product: {
                    __typename: 'RegularProduct',
                    id: productId,
                    catalogNumber: `SKU-${productId}`,
                    productType: TypeProductTypeEnum.Basic,
                    slug: `/product-${productId}`,
                    flags: [],
                    availability: { status: TypeAvailabilityStatusEnum.InStock },
                    price: { priceWithoutVat: '100', priceWithVat: '121', vatAmount: '21' },
                    giftPrice: { priceWithoutVat: '0', priceWithVat: '0', vatAmount: '0' },
                },
            }) as unknown as TypeCartItemFragment;

        const result = getGtmCreateOrderEventOrderPart(
            {
                ...cart,
                items: [
                    createItem('coffee-machine', TypeCartItemTypeEnum.Product, 1, 1),
                    createItem('coffee-machine-gift', TypeCartItemTypeEnum.ProductGift, 72, 1),
                    createItem('phone', TypeCartItemTypeEnum.Product, 2, 2),
                    createItem('phone-gift', TypeCartItemTypeEnum.ProductGift, 72, 2),
                ],
            },
            payment,
            [],
            '202600001',
            undefined,
            domainConfig,
            null,
        );

        expect(result.products).toEqual([
            expect.objectContaining({ id: 1, quantity: 1 }),
            expect.objectContaining({ id: 'gift-72', sku: 'gift-SKU-72', productType: 'gift', quantity: 3 }),
            expect.objectContaining({ id: 2, quantity: 2 }),
        ]);
    });

    test('should report transport and payment prices separately from the order value', () => {
        const result = getGtmCreateOrderEventOrderPart(
            cart,
            payment,
            [{ code: 'PROMO' }] as any,
            '202600001',
            getGtmReviewConsents(true),
            domainConfig,
            null,
        );

        expect(result).toMatchObject({
            currencyCode: 'EUR',
            id: '202600001',
            valueWithoutVat: 100,
            valueWithVat: 121,
            vatAmount: 21,
            paymentPriceWithoutVat: 10,
            paymentPriceWithVat: 12.1,
            transportPriceWithoutVat: 4,
            transportPriceWithVat: 4.84,
            transportType: 'Packetery',
            transportDetail: undefined,
            transportExtra: [],
            discountAmountWithoutVat: 5,
            discountAmountWithVat: 5,
            promoCodes: ['PROMO'],
            coupons: ['PROMO'],
            paymentType: 'Credit card',
            reviewConsents: {
                google: true,
                seznam: true,
                heureka: true,
            },
        });
    });

    test('should hide price-related values when prices are hidden', () => {
        const result = getGtmCreateOrderEventOrderPart(
            {
                ...cart,
                totalItemsPrice: {
                    priceWithoutVat: '***',
                    priceWithVat: '***',
                    vatAmount: '***',
                },
                totalDiscountPrice: {
                    priceWithoutVat: '***',
                    priceWithVat: '***',
                },
                transport: {
                    ...cart.transport,
                    price: {
                        priceWithoutVat: '***',
                        priceWithVat: '***',
                    },
                },
                giftVouchers: [{ code: 'VOUCHER-1', valueWithoutVat: '***', valueWithVat: '***', productName: null }],
            },
            {
                ...payment,
                price: {
                    priceWithoutVat: '***',
                    priceWithVat: '***',
                },
            },
            [],
            '202600001',
            getGtmReviewConsents(false),
            domainConfig,
            null,
        );

        expect(result.valueWithoutVat).toBeNull();
        expect(result.valueWithVat).toBeNull();
        expect(result.vatAmount).toBeNull();
        expect(result.paymentPriceWithoutVat).toBeNull();
        expect(result.paymentPriceWithVat).toBeNull();
        expect(result.transportPriceWithoutVat).toBeNull();
        expect(result.transportPriceWithVat).toBeNull();
        expect(result.discountAmountWithoutVat).toBeNull();
        expect(result.discountAmountWithVat).toBeNull();
        expect(result.voucherAmountWithoutVat).toBeNull();
        expect(result.voucherAmountWithVat).toBeNull();
        expect(result.reviewConsents).toEqual({
            google: false,
            seznam: false,
            heureka: false,
        });
    });

    test('should omit review consents when they are not available on the current domain', () => {
        const result = getGtmCreateOrderEventOrderPart(cart, payment, [], '202600001', undefined, domainConfig, null);

        expect(result).not.toHaveProperty('reviewConsents');
    });

    test('should report zero voucher values and no voucher names without applied vouchers', () => {
        const result = getGtmCreateOrderEventOrderPart(cart, payment, [], '202600001', undefined, domainConfig, null);

        expect(result.voucherAmountWithoutVat).toBe(0);
        expect(result.voucherAmountWithVat).toBe(0);
        expect(result.voucherName).toEqual([]);
    });

    test('should aggregate gift voucher amount, tax and names', () => {
        const result = getGtmCreateOrderEventOrderPart(
            {
                ...cart,
                giftVouchers: [
                    {
                        code: 'VOUCHER-1',
                        valueWithVat: '36.30',
                        valueWithoutVat: '30.00',
                        validUntil: '2030-01-01T00:00:00+00:00',
                        productName: 'Electronic gift voucher 1000 CZK',
                    },
                    {
                        code: 'VOUCHER-2',
                        valueWithVat: '20.50',
                        valueWithoutVat: '20.50',
                        validUntil: '2030-01-01T00:00:00+00:00',
                        productName: null,
                    },
                ],
            },
            payment,
            [],
            '202600001',
            undefined,
            domainConfig,
            null,
        );

        expect(result.voucherAmountWithoutVat).toBe(50.5);
        expect(result.voucherAmountWithVat).toBe(56.8);
        expect(result.voucherName).toEqual(['Electronic gift voucher 1000 CZK', 'VOUCHER-2']);
    });

    test('should describe the selected pickup place as the transport detail', () => {
        const pickupPlace = {
            name: 'Packeta Ostrava',
            street: 'Hlavni 1',
            city: 'Ostrava',
            postcode: '70200',
            country: { name: 'Czech Republic' },
        } as any;

        const result = getGtmCreateOrderEventOrderPart(
            cart,
            payment,
            [],
            '202600001',
            undefined,
            domainConfig,
            pickupPlace,
        );

        expect(result.transportDetail).toBe('Packeta Ostrava, Hlavni 1, Ostrava, Czech Republic, 70200');
        expect(result.transportExtra).toEqual([]);
    });

    test('should send undefined transport values for an order without transport', () => {
        const result = getGtmCreateOrderEventOrderPart(
            { ...cart, transport: null },
            payment,
            [],
            '202600001',
            undefined,
            domainConfig,
            null,
        );

        expect(result).toHaveProperty('transportType', undefined);
        expect(result).toHaveProperty('transportDetail', undefined);
    });
});
