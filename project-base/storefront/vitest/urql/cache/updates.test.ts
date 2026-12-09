import { Cache } from '@urql/exchange-graphcache';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { useSessionStore } from 'store/useSessionStore';
import { cacheUpdates } from 'urql/cache/updates';
import { afterEach, describe, expect, test, vi } from 'vitest';

const initialSessionState = useSessionStore.getState();

describe('cacheUpdates', () => {
    afterEach(() => {
        useSessionStore.setState(initialSessionState, true);
    });

    test('refreshes remaining complaint quantities in order details and ordered item lists', () => {
        const fields = ['complaints', 'order', 'orderItems', 'orderItemsSearch', 'products'];
        const invalidateMock = vi.fn();
        const cache = {
            inspectFields: vi.fn().mockReturnValue(fields.map((fieldName) => ({ fieldKey: fieldName, fieldName }))),
            invalidate: invalidateMock,
        } as unknown as Cache;
        const createComplaintUpdater = cacheUpdates.Mutation?.CreateComplaint;

        if (createComplaintUpdater === undefined) {
            throw new Error('CreateComplaint cache updater is not configured.');
        }

        createComplaintUpdater({} as never, {} as never, cache, {} as never);

        expect(invalidateMock).toHaveBeenCalledTimes(4);
        expect(invalidateMock).toHaveBeenCalledWith('Query', 'complaints');
        expect(invalidateMock).toHaveBeenCalledWith('Query', 'order');
        expect(invalidateMock).toHaveBeenCalledWith('Query', 'orderItems');
        expect(invalidateMock).toHaveBeenCalledWith('Query', 'orderItemsSearch');
        expect(invalidateMock).not.toHaveBeenCalledWith('Query', 'products');
    });

    test('invalidates order data after creating a product review', () => {
        const invalidateMock = vi.fn();
        const cache = {
            inspectFields: vi.fn().mockReturnValue([
                { fieldKey: 'currentCustomerUserProductReviews', fieldName: 'currentCustomerUserProductReviews' },
                { fieldKey: 'order({"urlHash":"order-url-hash"})', fieldName: 'order' },
                { fieldKey: 'products', fieldName: 'products' },
            ]),
            invalidate: invalidateMock,
        } as unknown as Cache;
        const createProductReviewUpdater = cacheUpdates.Mutation?.CreateProductReview;

        if (createProductReviewUpdater === undefined) {
            throw new Error('CreateProductReview cache updater is not configured.');
        }

        createProductReviewUpdater({} as never, {} as never, cache, {} as never);

        expect(invalidateMock).toHaveBeenCalledTimes(2);
        expect(invalidateMock).toHaveBeenNthCalledWith(1, 'Query', 'currentCustomerUserProductReviews');
        expect(invalidateMock).toHaveBeenNthCalledWith(2, 'Query', 'order({"urlHash":"order-url-hash"})');
    });

    test('forgets the loaded cart when a registration changes the customer identity', () => {
        useSessionStore.getState().setCart({ uuid: 'guest-cart' } as TypeCartFragment, 'guest-cart');
        const cache = { inspectFields: vi.fn().mockReturnValue([]), invalidate: vi.fn() } as unknown as Cache;
        const registerUpdater = cacheUpdates.Mutation?.Register;

        if (registerUpdater === undefined) {
            throw new Error('Register cache updater is not configured.');
        }

        registerUpdater({} as never, {} as never, cache, {} as never);

        expect(useSessionStore.getState().cart).toBeUndefined();
        expect(useSessionStore.getState().loadedCartUuid).toBeUndefined();
    });
});
