import {
    getTransportGroupPrice,
    isTransportSelectableInCart,
} from 'components/Pages/Order/TransportAndPayment/TransportAndPaymentSelect/transportGroupUtils';
import { TypeTransportWithAvailablePaymentsFragment } from 'graphql/requests/transports/fragments/TransportWithAvailablePaymentsFragment.generated';
import { TypeTransportUnavailabilityReasonInCartEnum } from 'graphql/types';
import { describe, expect, test } from 'vitest';

const HIDDEN_PRICE = '***';

const createTransport = (priceWithVat: string, isBlocked = false): TypeTransportWithAvailablePaymentsFragment =>
    ({
        price: { priceWithVat },
        productsBlockingSelectionInCart: isBlocked
            ? [{ reason: TypeTransportUnavailabilityReasonInCartEnum.PersonalPickupRequired, products: [] }]
            : [],
    }) as unknown as TypeTransportWithAvailablePaymentsFragment;

describe('isTransportSelectableInCart', () => {
    test('returns true when no products block the transport', () => {
        expect(isTransportSelectableInCart(createTransport('100'))).toBe(true);
    });

    test('returns false when products in the cart block the transport', () => {
        expect(isTransportSelectableInCart(createTransport('100', true))).toBe(false);
    });
});

describe('getTransportGroupPrice', () => {
    test('returns the single price without the from prefix when all prices are equal', () => {
        expect(getTransportGroupPrice([createTransport('100'), createTransport('100')])).toEqual({
            price: 100,
            shouldDisplayFromPrefix: false,
        });
    });

    test('returns the lowest price with the from prefix when prices differ', () => {
        expect(getTransportGroupPrice([createTransport('150'), createTransport('89')])).toEqual({
            price: 89,
            shouldDisplayFromPrefix: true,
        });
    });

    test('ignores blocked transports when computing the price', () => {
        expect(
            getTransportGroupPrice([createTransport('0', true), createTransport('150'), createTransport('120')]),
        ).toEqual({
            price: 120,
            shouldDisplayFromPrefix: true,
        });
    });

    test('drops the from prefix when only one selectable price remains', () => {
        expect(getTransportGroupPrice([createTransport('0', true), createTransport('150')])).toEqual({
            price: 150,
            shouldDisplayFromPrefix: false,
        });
    });

    test('returns null when all transports are blocked', () => {
        expect(getTransportGroupPrice([createTransport('0', true), createTransport('150', true)])).toBeNull();
    });

    test('returns null when no selectable transport has a visible price', () => {
        expect(getTransportGroupPrice([createTransport(HIDDEN_PRICE), createTransport('100', true)])).toBeNull();
    });
});
