import { SearchInput } from 'components/Forms/TextInput/SearchInput';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { AnimatePresence } from 'framer-motion';
import { useAutocompleteFavoritesQuery } from 'graphql/requests/autocomplete/queries/AutocompleteFavoritesQuery.generated';
import { useAutocompleteSearchQuery } from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import { useGtmAutocompleteResultsViewEvent } from 'gtm/utils/pageReadyEvents/useGtmAutocompleteResultsViewEvent';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { FocusEvent, KeyboardEvent, RefObject, useEffect, useRef, useState } from 'react';
import { useCookiesStore } from 'store/useCookiesStore';
import { usePersistStore } from 'store/usePersistStore';
import { useSessionStore } from 'store/useSessionStore';
import { twJoin } from 'tailwind-merge';
import { SkeletonEnum } from 'types/skeletons';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { SEARCH_QUERY_PARAMETER_NAME, SEARCH_SOURCE_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { RECENT_SEARCH_SOURCE } from 'utils/search/recentSearches';
import { searchSessionId } from 'utils/search/searchSessionId';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { twMergeCustom } from 'utils/twMerge';
import { useMediaMin } from 'utils/ui/useMediaMin';
import { useDebounce } from 'utils/useDebounce';
import { useFocusTrap } from 'utils/useFocusTrap';
import {
    AUTOCOMPLETE_CATEGORY_LIMIT,
    AUTOCOMPLETE_ITEM_SELECTOR,
    AUTOCOMPLETE_PRODUCT_LIMIT,
    MINIMAL_SEARCH_QUERY_LENGTH,
} from './constants';

const AutocompleteSearchPopup = dynamic(() =>
    import('./AutocompleteSearchPopup').then((component) => component.AutocompleteSearchPopup),
);

const Overlay = dynamic(() => import('components/Basic/Overlay/Overlay').then((component) => component.Overlay));

export type AutocompleteSearchProps = {
    inputRef?: RefObject<HTMLInputElement | null>;
    inputClassName?: string;
    inputId?: string;
    popupClassName?: string;
    shouldOpenPopupOnMount?: boolean;
    shouldFocusOnMount?: boolean;
    shouldRenderResultsOverlay?: boolean;
    onClearEmpty?: () => void;
    onSearchSubmit?: () => void;
};

export const AutocompleteSearch: FC<AutocompleteSearchProps> = ({
    inputRef,
    inputClassName,
    inputId,
    popupClassName,
    shouldFocusOnMount,
    shouldOpenPopupOnMount,
    shouldRenderResultsOverlay = true,
    onClearEmpty,
    onSearchSubmit,
}) => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const router = useRouter();
    const [searchUrl] = getInternationalizedStaticUrls(['/search'], url);
    const searchSectionRef = useRef<HTMLDivElement>(null);
    const localSearchInputRef = useRef<HTMLInputElement>(null);
    const searchInputRef = inputRef ?? localSearchInputRef;

    const [isSearchResultsPopupOpen, setIsSearchResultsPopupOpen] = useState(!!shouldOpenPopupOnMount);
    const [searchQueryValue, setSearchQueryValue] = useState('');
    const [isResultFocused, setIsResultFocused] = useState(false);
    const [shouldFocusFirstResult, setShouldFocusFirstResult] = useState(false);
    // read here, where it is known before the popup opens, so the popup does not change right after it shows
    const isDesktop = useMediaMin('vl') === true;

    const userIdentifier = useCookiesStore((store) => store.userIdentifier);
    const updatePageLoadingState = useSessionStore((s) => s.updatePageLoadingState);
    const recentSearches = usePersistStore((store) => store.recentSearches);
    const addRecentSearch = usePersistStore((store) => store.addRecentSearch);

    const debouncedSearchQuery = useDebounce(searchQueryValue, 200);
    const isWithValidSearchQuery = searchQueryValue.length >= MINIMAL_SEARCH_QUERY_LENGTH;

    const [{ data: autocompleteSearchData, fetching: areAutocompleteSearchDataFetching }] = useAutocompleteSearchQuery({
        variables: {
            search: debouncedSearchQuery,
            maxCategoryCount: AUTOCOMPLETE_CATEGORY_LIMIT,
            maxProductCount: AUTOCOMPLETE_PRODUCT_LIMIT,
            isAutocomplete: true,
            userIdentifier,
            sessionId: searchSessionId,
        },
        pause: debouncedSearchQuery.length < MINIMAL_SEARCH_QUERY_LENGTH,
        requestPolicy: 'network-only',
    });

    // the results belong to the debounced query, so they are not shown under a query that was not searched yet
    const isWaitingForSearchResults = areAutocompleteSearchDataFetching || searchQueryValue !== debouncedSearchQuery;

    const [{ data: favoritesData, fetching: areFavoritesFetching }] = useAutocompleteFavoritesQuery();

    const searchData = isWithValidSearchQuery ? autocompleteSearchData : undefined;

    const isWithFavorites = !!(
        favoritesData?.autocompleteFavorites.products.length ||
        favoritesData?.autocompleteFavorites.categories.length ||
        favoritesData?.autocompleteFavorites.brands.length
    );

    const visibleRecentSearches = searchQueryValue ? [] : recentSearches;

    const shouldShowPopup = isWithFavorites || isWithValidSearchQuery || visibleRecentSearches.length > 0;
    const isSearchResultsPopupVisible = isSearchResultsPopupOpen && shouldShowPopup;

    const showFavorites = !isWithValidSearchQuery && isWithFavorites;
    const enterHintLabel = isResultFocused ? t('Enter key: open') : t('Enter key: search');

    // the customer goes on with the field, so a result that renders later must not take the focus
    const changeSearchQuery = (query: string) => {
        setSearchQueryValue(query);
        setShouldFocusFirstResult(false);
    };

    const navigateToSearchResults = (query: string, source?: typeof RECENT_SEARCH_SOURCE) => {
        addRecentSearch(query);
        setIsSearchResultsPopupOpen(false);
        searchInputRef.current?.blur();
        updatePageLoadingState({ redirectPageType: SkeletonEnum.Category });
        router.push({
            pathname: searchUrl,
            query: {
                [SEARCH_QUERY_PARAMETER_NAME]: query,
                ...(source ? { [SEARCH_SOURCE_QUERY_PARAMETER_NAME]: source } : {}),
            },
        });
        changeSearchQuery('');
        onSearchSubmit?.();
    };

    const searchRecentQueryAgain = (query: string) => {
        navigateToSearchResults(query, RECENT_SEARCH_SOURCE);
    };

    const handleSearch = () => {
        if (isWithValidSearchQuery) {
            navigateToSearchResults(searchQueryValue);
        }
    };

    const focusSearchInput = () => {
        searchInputRef.current?.focus();
    };

    const handleClosePopup = () => {
        setIsSearchResultsPopupOpen(false);
        setShouldFocusFirstResult(false);
        focusSearchInput();
    };

    const handleOpenPopup = () => {
        if (shouldShowPopup) {
            setIsSearchResultsPopupOpen(true);
        }
    };

    const trackFocusedResult = (event: FocusEvent<HTMLElement>) => {
        setIsResultFocused(event.target.matches(AUTOCOMPLETE_ITEM_SELECTOR));
    };

    const getVisibleResults = () =>
        Array.from(searchSectionRef.current?.querySelectorAll<HTMLElement>(AUTOCOMPLETE_ITEM_SELECTOR) ?? []).filter(
            (result) => result.offsetParent !== null,
        );

    const focusResult = (result: HTMLElement) => {
        result.focus({ preventScroll: true });
        // unlike the focus, this scrolls the popup only as far as needed to show the result
        result.scrollIntoView({ block: 'nearest' });
    };

    const focusFirstResult = () => {
        const firstResult = getVisibleResults().at(0);
        // the customer may have moved on from the field while the results were loading
        const isFieldFocused = document.activeElement === searchInputRef.current;

        setShouldFocusFirstResult(false);

        if (firstResult && isFieldFocused) {
            focusResult(firstResult);
        }
    };

    /**
     * The arrow keys move through the results in the order of the document, the recent searches and the products first,
     * then the categories, brands and articles; up from the first result returns to the field.
     */
    const moveFocusBetweenResults = (event: KeyboardEvent<HTMLElement>) => {
        const visibleResults = getVisibleResults();

        if (!visibleResults.length) {
            return;
        }

        event.preventDefault();
        const focusedResultIndex = visibleResults.indexOf(document.activeElement as HTMLElement);
        const nextResultIndex =
            event.key === 'ArrowDown'
                ? Math.min(focusedResultIndex + 1, visibleResults.length - 1)
                : focusedResultIndex - 1;

        if (nextResultIndex < 0) {
            focusSearchInput();

            return;
        }

        focusResult(visibleResults[nextResultIndex]);
    };

    // the popup loads on demand, so its first result gets the focus only when the popup asks for it
    const openPopupOnFirstResult = (event: KeyboardEvent<HTMLElement>) => {
        event.preventDefault();
        setShouldFocusFirstResult(true);
        setIsSearchResultsPopupOpen(true);
    };

    const handleArrowKeys = (event: KeyboardEvent<HTMLElement>) => {
        const isArrowKey = event.key === 'ArrowDown' || event.key === 'ArrowUp';
        const isArrowDownInField = event.key === 'ArrowDown' && event.target === searchInputRef.current;

        if (isArrowKey && isSearchResultsPopupVisible) {
            moveFocusBetweenResults(event);
        } else if (isArrowDownInField && shouldShowPopup) {
            openPopupOnFirstResult(event);
        }
    };

    useGtmAutocompleteResultsViewEvent(searchData, debouncedSearchQuery);

    useFocusTrap(isSearchResultsPopupVisible ? searchSectionRef : undefined);

    useEffect(() => {
        if (shouldFocusOnMount) {
            window.requestAnimationFrame(() => searchInputRef.current?.focus());
        }
    }, [shouldFocusOnMount]);

    useEffect(() => {
        if (shouldOpenPopupOnMount) {
            setIsSearchResultsPopupOpen(true);
        }
    }, [shouldOpenPopupOnMount]);

    return (
        <>
            {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: The search landmark delegates the arrow keys from the field to the results inside it, like a combobox. */}
            <search
                aria-label={t('Site search section', { ns: 'accessibility' })}
                ref={searchSectionRef}
                className={twJoin(
                    'relative flex w-full transition-all',
                    isSearchResultsPopupVisible && 'z-aboveOverlay',
                )}
                onFocus={trackFocusedResult}
                onKeyDown={handleArrowKeys}
            >
                <SearchInput
                    aria-haspopup="listbox"
                    ariaLabelForSearchButton={t('Go to search page', { ns: 'accessibility' })}
                    className={twMergeCustom('border-header-search w-full', inputClassName)}
                    enterHintLabel={isWithValidSearchQuery ? enterHintLabel : undefined}
                    inputId={inputId}
                    inputRef={searchInputRef}
                    label={t('Write what you are looking for...')}
                    shouldShowSpinnerInInput={areAutocompleteSearchDataFetching}
                    value={searchQueryValue}
                    onChange={(e) => changeSearchQuery(e.currentTarget.value)}
                    onClear={() => changeSearchQuery('')}
                    onClearEmpty={onClearEmpty}
                    onOpenPopup={handleOpenPopup}
                    onSearch={handleSearch}
                />

                <AnimatePresence>
                    {isSearchResultsPopupVisible && (
                        <AutocompleteSearchPopup
                            areFavoritesLoading={areFavoritesFetching && !favoritesData}
                            areAutocompleteSearchDataFetching={isWaitingForSearchResults}
                            autocompleteSearchQueryValue={searchQueryValue}
                            autocompleteSearchResults={searchData}
                            favoritesData={favoritesData}
                            isDesktop={isDesktop}
                            popupClassName={popupClassName}
                            recentSearches={visibleRecentSearches}
                            shouldFocusFirstResult={shouldFocusFirstResult}
                            showFavorites={showFavorites}
                            onClosePopupCallback={handleClosePopup}
                            onFocusFirstResult={focusFirstResult}
                            onRecentSearch={searchRecentQueryAgain}
                            onRecentSearchesRemoved={focusSearchInput}
                            onSearch={navigateToSearchResults}
                        />
                    )}
                </AnimatePresence>
            </search>

            {shouldRenderResultsOverlay && (
                <Overlay isActive={isSearchResultsPopupVisible} onClick={handleClosePopup} />
            )}
        </>
    );
};
