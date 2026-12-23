const RECENT_SEARCHES_LIMIT = 5;

export const RECENT_SEARCH_SOURCE = 'recentSearch' as const;

const isSameSearch = (firstQuery: string, secondQuery: string): boolean =>
    firstQuery.toLocaleLowerCase() === secondQuery.toLocaleLowerCase();

export const getRecentSearchesWithQuery = (recentSearches: string[], query: string): string[] => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
        return recentSearches;
    }

    const otherSearches = recentSearches.filter((recentSearch) => !isSameSearch(recentSearch, trimmedQuery));

    return [trimmedQuery, ...otherSearches].slice(0, RECENT_SEARCHES_LIMIT);
};

export const getRecentSearchesWithoutQuery = (recentSearches: string[], query: string): string[] =>
    recentSearches.filter((recentSearch) => !isSameSearch(recentSearch, query));
