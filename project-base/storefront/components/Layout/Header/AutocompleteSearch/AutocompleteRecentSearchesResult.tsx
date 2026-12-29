import { ClockIcon } from 'components/Basic/Icon/ClockIcon';
import { CloseIcon } from 'components/Basic/Icon/CloseIcon';
import { TIDs } from 'cypress/tids';
import { GtmDeleteKeywordType } from 'gtm/enums/GtmDeleteKeywordType';
import { GtmSectionType } from 'gtm/enums/GtmSectionType';
import { onGtmAutocompleteResultClickEventHandler } from 'gtm/handlers/onGtmAutocompleteResultClickEventHandler';
import { onGtmDeleteKeywordEventHandler } from 'gtm/handlers/onGtmDeleteKeywordEventHandler';
import { usePersistStore } from 'store/usePersistStore';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { AutocompleteSection } from './AutocompleteSection';
import {
    AUTOCOMPLETE_CHIP_TW_CLASS,
    AUTOCOMPLETE_ROW_TW_CLASS,
    AUTOCOMPLETE_SECTION_ACTION_TW_CLASS,
} from './constants';

/**
 * The search and its removal are two buttons that look like one row, so they turn grey together on hover.
 */
const RECENT_SEARCH_HOVER_TW_CLASS =
    'group-hover/recent-search:bg-background-most vl:group-hover/recent-search:bg-background-more';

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
        <AutocompleteSection
            className="vl:not-last:border-border-less vl:not-last:border-b vl:not-last:pb-2"
            tid={TIDs.layout_header_search_autocomplete_popup_recent_searches}
            title={t('Recent searches')}
            variant="chips"
            action={
                <button className={AUTOCOMPLETE_SECTION_ACTION_TW_CLASS} type="button" onClick={clearAllRecentSearches}>
                    {t('Clear all')}
                </button>
            }
        >
            {recentSearches.map((recentSearch) => (
                <li key={recentSearch} className="group/recent-search flex max-w-full shrink-0">
                    <button
                        data-autocomplete-item
                        type="button"
                        className={twMergeCustom(
                            AUTOCOMPLETE_ROW_TW_CLASS,
                            AUTOCOMPLETE_CHIP_TW_CLASS,
                            RECENT_SEARCH_HOVER_TW_CLASS,
                            'vl:flex-1 vl:rounded-r-none min-w-0 cursor-pointer rounded-r-none pr-1.5 pl-3',
                        )}
                        onClick={() => searchAgain(recentSearch)}
                    >
                        <ClockIcon aria-hidden="true" className="text-icon-less size-4.5 shrink-0" />
                        <span className="truncate">{recentSearch}</span>
                    </button>

                    <button
                        type="button"
                        aria-label={t('Remove {{ query }} from recent searches', {
                            ns: 'accessibility',
                            query: recentSearch,
                        })}
                        className={twMergeCustom(
                            AUTOCOMPLETE_ROW_TW_CLASS,
                            AUTOCOMPLETE_CHIP_TW_CLASS,
                            RECENT_SEARCH_HOVER_TW_CLASS,
                            'text-icon-less hover:text-text-error vl:rounded-l-none shrink-0 cursor-pointer rounded-l-none pr-3.5 pl-2',
                        )}
                        onClick={() => removeFromRecentSearches(recentSearch)}
                    >
                        <CloseIcon aria-hidden="true" className="size-3.5" />
                    </button>
                </li>
            ))}
        </AutocompleteSection>
    );
};
