import { getGtmPickupPlaceFromStore } from 'gtm/mappers/getGtmPickupPlaceFromStore';
// Import after mocking
import { getLastOrderPickupPlace, PICKUP_POINT_NOT_SET_ERROR_MESSAGE } from 'utils/cart/pickupPlaceCalculations';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock the external dependencies BEFORE importing the function
vi.mock('gtm/mappers/getGtmPickupPlaceFromStore', () => ({
    getGtmPickupPlaceFromStore: vi.fn(),
}));

// Type the mocked functions
const mockGetGtmPickupPlaceFromStore = vi.mocked(getGtmPickupPlaceFromStore);

describe('getLastOrderPickupPlace', () => {
    const mockPacketeryPoint = {
        identifier: 'pickup-456',
        name: 'Packetery Point',
        city: 'Prague',
        street: 'Main St 123',
    } as any;

    const mockApiPickupPlace = {
        identifier: 'api-pickup-789',
        name: 'API Store',
        city: 'Brno',
        street: 'API St 789',
    } as any;

    const mockGtmStoreResult = {
        identifier: 'gtm-store-123',
        name: 'GTM Store',
    } as any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockGetGtmPickupPlaceFromStore.mockReturnValue(mockGtmStoreResult);
    });

    describe('when packeteryPickupPoint matches identifier', () => {
        it('should return packeteryPickupPoint when identifiers match exactly', () => {
            const result = getLastOrderPickupPlace('pickup-456', mockApiPickupPlace, mockPacketeryPoint);

            expect(result).toBe(mockPacketeryPoint);
            expect(mockGetGtmPickupPlaceFromStore).not.toHaveBeenCalled();
        });

        it('should prioritize packeteryPickupPoint over API data when identifiers match', () => {
            const result = getLastOrderPickupPlace(
                'pickup-456',
                { ...mockApiPickupPlace, identifier: 'different-id' } as any,
                mockPacketeryPoint,
            );

            expect(result).toBe(mockPacketeryPoint);
            expect(mockGetGtmPickupPlaceFromStore).not.toHaveBeenCalled();
        });
    });

    describe('when packeteryPickupPoint does not match identifier', () => {
        const nonMatchingPacketeryPoint = {
            ...mockPacketeryPoint,
            identifier: 'different-identifier',
        } as any;

        it('should use API pickup place when available', () => {
            const result = getLastOrderPickupPlace('pickup-456', mockApiPickupPlace, nonMatchingPacketeryPoint);

            expect(result).toBe(mockGtmStoreResult);
            expect(mockGetGtmPickupPlaceFromStore).toHaveBeenCalledTimes(1);
            expect(mockGetGtmPickupPlaceFromStore).toHaveBeenCalledWith(mockApiPickupPlace);
        });

        it('should throw error when API pickup place is not available', () => {
            expect(() => {
                getLastOrderPickupPlace('pickup-456', null, nonMatchingPacketeryPoint);
            }).toThrow(PICKUP_POINT_NOT_SET_ERROR_MESSAGE);
        });

        it('should throw error when packeteryPickupPoint has an empty identifier', () => {
            expect(() => {
                getLastOrderPickupPlace('pickup-456', null, { ...mockPacketeryPoint, identifier: '' } as any);
            }).toThrow(PICKUP_POINT_NOT_SET_ERROR_MESSAGE);
        });

        it('should not use API pickup place when identifier is missing', () => {
            const apiPlaceWithoutIdentifier = {
                ...mockApiPickupPlace,
                identifier: null,
            } as any;

            expect(() => {
                getLastOrderPickupPlace('pickup-456', apiPlaceWithoutIdentifier, null);
            }).toThrow(PICKUP_POINT_NOT_SET_ERROR_MESSAGE);

            expect(mockGetGtmPickupPlaceFromStore).not.toHaveBeenCalled();
        });

        it('should not use API pickup place when identifier is undefined', () => {
            const apiPlaceWithUndefinedIdentifier = {
                ...mockApiPickupPlace,
                identifier: undefined,
            } as any;

            expect(() => {
                getLastOrderPickupPlace('pickup-456', apiPlaceWithUndefinedIdentifier, null);
            }).toThrow(PICKUP_POINT_NOT_SET_ERROR_MESSAGE);

            expect(mockGetGtmPickupPlaceFromStore).not.toHaveBeenCalled();
        });
    });

    describe('when neither packeteryPickupPoint nor API pickup place is available', () => {
        it('should throw error when packeteryPickupPoint is null', () => {
            expect(() => {
                getLastOrderPickupPlace('pickup-456', null, null);
            }).toThrow(PICKUP_POINT_NOT_SET_ERROR_MESSAGE);

            expect(mockGetGtmPickupPlaceFromStore).not.toHaveBeenCalled();
        });

        it('should throw error when packeteryPickupPoint is undefined', () => {
            expect(() => {
                getLastOrderPickupPlace('pickup-456', undefined as any, undefined as any);
            }).toThrow(PICKUP_POINT_NOT_SET_ERROR_MESSAGE);
        });
    });
});
