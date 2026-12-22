import { CloseIcon } from 'components/Basic/Icon/CloseIcon';
import { Tag } from 'components/Basic/Tag/Tag';
import { TIDs } from 'cypress/tids';
import { GtmDeleteKeywordType } from 'gtm/enums/GtmDeleteKeywordType';
import { GtmSectionType } from 'gtm/enums/GtmSectionType';
import { onGtmAutocompleteResultClickEventHandler } from 'gtm/handlers/onGtmAutocompleteResultClickEventHandler';
import { onGtmDeleteKeywordEventHandler } from 'gtm/handlers/onGtmDeleteKeywordEventHandler';
import { usePersistStore } from 'store/usePersistStore';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { AUTOCOMPLETE_CHIP_ROW_TW_CLASS } from './constants';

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
            <div className="mb-2 flex items-baseline justify-between gap-4">
                <h2 className="font-secondary text-text-default text-sm font-semibold">{t('Recent searches')}</h2>

                <button
                    className="font-secondary text-link-default hover:text-link-hovered cursor-pointer rounded-sm text-sm font-semibold underline"
                    type="button"
                    onClick={clearAllRecentSearches}
                >
                    {t('Clear all')}
                </button>
            </div>

            <ul className={twJoin(AUTOCOMPLETE_CHIP_ROW_TW_CLASS, 'vl:flex-wrap')}>
                {recentSearches.map((recentSearch) => (
                    <li key={recentSearch} className="flex shrink-0">
                        <Tag
                            data-autocomplete-item
                            className="vl:h-auto vl:whitespace-normal h-10 rounded-l-full rounded-r-none pr-2 whitespace-nowrap"
                            onClick={() => searchAgain(recentSearch)}
                        >
                            {recentSearch}
                        </Tag>

                        <Tag
                            ariaLabel={t('Remove {{ query }} from recent searches', {
                                ns: 'accessibility',
                                query: recentSearch,
                            })}
                            className="text-text-less hover:text-text-error vl:h-auto h-10 rounded-l-none rounded-r-full pl-1.5"
                            onClick={() => removeFromRecentSearches(recentSearch)}
                        >
                            <CloseIcon className="size-3.5" />
                        </Tag>
                    </li>
                ))}
            </ul>
        </div>
    );
};
