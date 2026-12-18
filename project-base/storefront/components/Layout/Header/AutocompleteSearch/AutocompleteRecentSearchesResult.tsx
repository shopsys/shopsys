import { CloseIcon } from 'components/Basic/Icon/CloseIcon';
import { Tag } from 'components/Basic/Tag/Tag';
import { TIDs } from 'cypress/tids';
import { GtmDeleteKeywordType } from 'gtm/enums/GtmDeleteKeywordType';
import { GtmSectionType } from 'gtm/enums/GtmSectionType';
import { onGtmAutocompleteResultClickEventHandler } from 'gtm/handlers/onGtmAutocompleteResultClickEventHandler';
import { onGtmDeleteKeywordEventHandler } from 'gtm/handlers/onGtmDeleteKeywordEventHandler';
import { usePersistStore } from 'store/usePersistStore';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { SearchResultSectionGroup, SearchResultSectionTitle } from './AutocompleteSearchPopup';

type AutocompleteRecentSearchesResultProps = {
    recentSearches: string[];
    onSearch: (query: string) => void;
    onRecentSearchesRemoved: () => void;
};

export const AutocompleteRecentSearchesResult: FC<AutocompleteRecentSearchesResultProps> = ({
    recentSearches,
    onSearch,
    onRecentSearchesRemoved,
}) => {
    const { t } = useTranslation();
    const removeRecentSearch = usePersistStore((store) => store.removeRecentSearch);
    const clearRecentSearches = usePersistStore((store) => store.clearRecentSearches);

    const searchAgain = (query: string) => {
        onGtmAutocompleteResultClickEventHandler(query, GtmSectionType.recentSearch, query);
        onSearch(query);
    };

    // The removed button disappears with its focus, so the focus returns to the search input.
    const removeFromRecentSearches = (query: string) => {
        removeRecentSearch(query);
        onGtmDeleteKeywordEventHandler(GtmDeleteKeywordType.autocomplete, query);
        onRecentSearchesRemoved();
    };

    const clearAllRecentSearches = () => {
        clearRecentSearches();
        recentSearches.forEach((recentSearch) =>
            onGtmDeleteKeywordEventHandler(GtmDeleteKeywordType.autocomplete, recentSearch),
        );
        onRecentSearchesRemoved();
    };

    return (
        <div data-tid={TIDs.layout_header_search_autocomplete_popup_recent_searches}>
            <div className="flex items-baseline justify-between gap-4">
                <SearchResultSectionTitle>{t('Recent searches')}</SearchResultSectionTitle>

                <button
                    className="font-secondary text-link-default hover:text-link-hovered cursor-pointer rounded-sm text-sm font-semibold underline"
                    type="button"
                    onClick={clearAllRecentSearches}
                >
                    {t('Clear all')}
                </button>
            </div>

            <SearchResultSectionGroup>
                {recentSearches.map((recentSearch) => (
                    <li key={recentSearch} className="flex">
                        <Tag className="rounded-r-none pr-2" onClick={() => searchAgain(recentSearch)}>
                            {recentSearch}
                        </Tag>

                        <Tag
                            ariaLabel={t('Remove {{ query }} from recent searches', {
                                ns: 'accessibility',
                                query: recentSearch,
                            })}
                            className="text-text-less hover:text-text-error rounded-l-none pl-1.5"
                            onClick={() => removeFromRecentSearches(recentSearch)}
                        >
                            <CloseIcon className="size-3.5" />
                        </Tag>
                    </li>
                ))}
            </SearchResultSectionGroup>
        </div>
    );
};
