import { createRecentSearchesSlice } from 'store/slices/createRecentSearchesSlice';
import { describe, expect, test } from 'vitest';
import { create } from 'zustand';

const createStoreWithSearches = (...queries: string[]) => {
    const store = create(createRecentSearchesSlice);
    queries.forEach((query) => store.getState().addRecentSearch(query));

    return store;
};

describe('recent searches', () => {
    test('keeps the five newest trimmed queries with the newest first', () => {
        const store = createStoreWithSearches('phone', ' laptop ', 'tv', 'mouse', 'keyboard', 'monitor');

        expect(store.getState().recentSearches).toEqual(['monitor', 'keyboard', 'mouse', 'tv', 'laptop']);
    });

    test('moves a repeated query to the top regardless of letter case and keeps its latest spelling', () => {
        const store = createStoreWithSearches('phone', 'laptop', 'Phone');

        expect(store.getState().recentSearches).toEqual(['Phone', 'laptop']);
    });

    test('ignores an empty query', () => {
        const store = createStoreWithSearches('phone', '   ');

        expect(store.getState().recentSearches).toEqual(['phone']);
    });

    test('removes one query regardless of letter case and clears all queries', () => {
        const store = createStoreWithSearches('phone', 'laptop');

        store.getState().removeRecentSearch('PHONE');
        expect(store.getState().recentSearches).toEqual(['laptop']);

        store.getState().clearRecentSearches();
        expect(store.getState().recentSearches).toEqual([]);
    });
});
