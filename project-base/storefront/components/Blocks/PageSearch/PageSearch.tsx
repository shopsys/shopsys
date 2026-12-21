import { SearchInput } from 'components/Forms/TextInput/SearchInput';
import { MINIMAL_SEARCH_QUERY_LENGTH } from 'components/Layout/Header/AutocompleteSearch/constants';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useSessionStore } from 'store/useSessionStore';
import { SkeletonEnum } from 'types/skeletons';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

type PageSearchProps = {
    inputId: string;
};

/**
 * A search field in the page content, e.g. in an empty state, that opens the search page with the typed query.
 * Suggestions stay with the search in the header: a popup in the page content would be covered by the blocks
 * rendered below the page.
 */
export const PageSearch: FC<PageSearchProps> = ({ inputId }) => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const router = useRouter();
    const [searchUrl] = getInternationalizedStaticUrls(['/search'], url);
    const updatePageLoadingState = useSessionStore((s) => s.updatePageLoadingState);
    const [searchQueryValue, setSearchQueryValue] = useState('');

    const openSearchPage = () => {
        if (searchQueryValue.trim().length < MINIMAL_SEARCH_QUERY_LENGTH) {
            return;
        }

        updatePageLoadingState({ redirectPageType: SkeletonEnum.Category });
        router.push({ pathname: searchUrl, query: { q: searchQueryValue } });
    };

    return (
        <div className="w-full text-left">
            <SearchInput
                ariaLabelForSearchButton={t('Go to search page', { ns: 'accessibility' })}
                inputId={inputId}
                label={t('Write what you are looking for...')}
                shouldShowSpinnerInInput={false}
                value={searchQueryValue}
                onChange={(event) => setSearchQueryValue(event.currentTarget.value)}
                onClear={() => setSearchQueryValue('')}
                onSearch={openSearchPage}
            />
        </div>
    );
};
