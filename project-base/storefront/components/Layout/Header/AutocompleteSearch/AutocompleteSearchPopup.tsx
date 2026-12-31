import { m } from 'framer-motion';
import { TypeAutocompleteFavoritesQuery } from 'graphql/requests/autocomplete/queries/AutocompleteFavoritesQuery.generated';
import { TypeAutocompleteSearchQuery } from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import { useEffect } from 'react';
import { RemoveScroll } from 'react-remove-scroll';
import { fadeAnimation } from 'utils/animations/animationVariants';
import { twMergeCustom } from 'utils/twMerge';
import { useKeypress } from 'utils/useKeyPress';
import { AutocompleteFavorites } from './AutocompleteFavorites';
import { AutocompleteRecentSearchesResult } from './AutocompleteRecentSearchesResult';
import { AutocompleteSearchResults } from './AutocompleteSearchResults';
import { AutocompleteSkeleton } from './AutocompleteSkeleton';

type AutocompleteProps = {
    autocompleteSearchResults: TypeAutocompleteSearchQuery | undefined;
    autocompleteSearchQueryValue: string;
    onClosePopupCallback: () => void;
    areAutocompleteSearchDataFetching: boolean;
    favoritesData: TypeAutocompleteFavoritesQuery | undefined;
    areFavoritesLoading: boolean;
    isDesktop: boolean;
    popupClassName?: string;
    recentSearches: string[];
    /**
     * The popup was opened with the arrow key, so its first result gets the focus as soon as it renders
     */
    shouldFocusFirstResult: boolean;
    showFavorites: boolean;
    onFocusFirstResult: () => void;
    onSearch: (query: string) => void;
    onRecentSearch: (query: string) => void;
    onRecentSearchesRemoved: () => void;
};

export const AutocompleteSearchPopup: FC<AutocompleteProps> = ({
    autocompleteSearchQueryValue,
    areAutocompleteSearchDataFetching,
    autocompleteSearchResults,
    onClosePopupCallback,
    favoritesData,
    areFavoritesLoading,
    isDesktop,
    popupClassName,
    recentSearches,
    shouldFocusFirstResult,
    showFavorites,
    onFocusFirstResult,
    onSearch,
    onRecentSearch,
    onRecentSearchesRemoved,
}) => {
    const isWithRecentSearches = recentSearches.length > 0;
    const isSearchShown = !showFavorites && !isWithRecentSearches;
    const isSearchLoading = isSearchShown && (areAutocompleteSearchDataFetching || !autocompleteSearchResults);

    useKeypress('Escape', () => onClosePopupCallback());

    useEffect(() => {
        if (shouldFocusFirstResult && !isSearchLoading) {
            onFocusFirstResult();
        }
    }, [shouldFocusFirstResult, isSearchLoading, onFocusFirstResult]);

    return (
        <RemoveScroll>
            <m.div
                animate="visible"
                exit="hidden"
                initial="hidden"
                variants={fadeAnimation}
                className={twMergeCustom(
                    'z-aboveOverlay bg-background-default absolute -bottom-3 left-0 origin-top translate-y-full overflow-auto rounded-xl p-5',
                    // the search starts beside the logo (13rem from the left), so the popup ends with the page content
                    'vl:w-[min(50rem,calc(100vw-14.25rem))] w-full',
                    'vl:max-h-[calc(98vh-120px)] max-h-[calc(85vh-100px)] md:max-h-[calc(98vh-169px)] lg:max-h-[calc(98vh-180px)]',
                    popupClassName,
                )}
            >
                {isSearchLoading && <AutocompleteSkeleton />}

                {!isSearchShown && (
                    <AutocompleteFavorites
                        areFavoritesLoading={areFavoritesLoading}
                        favoritesData={showFavorites ? favoritesData : undefined}
                        isDesktop={isDesktop}
                        onClosePopupCallback={onClosePopupCallback}
                    >
                        {isWithRecentSearches && (
                            <AutocompleteRecentSearchesResult
                                recentSearches={recentSearches}
                                onRecentSearchesRemoved={onRecentSearchesRemoved}
                                onSearch={onRecentSearch}
                            />
                        )}
                    </AutocompleteFavorites>
                )}

                {isSearchShown && !isSearchLoading && autocompleteSearchResults && (
                    <AutocompleteSearchResults
                        autocompleteSearchQueryValue={autocompleteSearchQueryValue}
                        autocompleteSearchResults={autocompleteSearchResults}
                        favoritesData={favoritesData}
                        isDesktop={isDesktop}
                        onClosePopupCallback={onClosePopupCallback}
                        onSearch={onSearch}
                    />
                )}
            </m.div>
        </RemoveScroll>
    );
};
