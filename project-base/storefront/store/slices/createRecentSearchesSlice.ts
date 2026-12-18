import { getRecentSearchesWithoutQuery, getRecentSearchesWithQuery } from 'utils/search/recentSearches';
import { StateCreator } from 'zustand';

type RecentSearchesState = {
    recentSearches: string[];
};

export type RecentSearchesSlice = RecentSearchesState & {
    addRecentSearch: (query: string) => void;
    removeRecentSearch: (query: string) => void;
    clearRecentSearches: () => void;
};

export const defaultRecentSearchesState: RecentSearchesState = {
    recentSearches: [],
};

export const createRecentSearchesSlice: StateCreator<RecentSearchesSlice> = (set) => ({
    ...defaultRecentSearchesState,

    addRecentSearch: (query) => {
        set((state) => ({ recentSearches: getRecentSearchesWithQuery(state.recentSearches, query) }));
    },
    removeRecentSearch: (query) => {
        set((state) => ({ recentSearches: getRecentSearchesWithoutQuery(state.recentSearches, query) }));
    },
    clearRecentSearches: () => {
        set({ recentSearches: [] });
    },
});
