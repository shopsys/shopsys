import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import type { MouseEvent } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { AUTOCOMPLETE_SECTION_ACTION_TW_CLASS } from './constants';

type AutocompleteAllResultsLinkProps = {
    searchQuery: string;
    isDesktop: boolean;
    onSearch: (query: string) => void;
};

/**
 * The popup shows only the first results of every section, the search page shows all of them. It is a text link beside
 * the name of the products from the desktop up and a button under all results on a phone. The arrow keys skip it, Enter
 * in the search field does the same.
 */
export const AutocompleteAllResultsLink: FC<AutocompleteAllResultsLinkProps> = ({
    searchQuery,
    isDesktop,
    onSearch,
}) => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [searchUrl] = getInternationalizedStaticUrls(['/search'], url);

    // The link keeps its address for a new tab, a plain click goes the way of a submitted search, which remembers it.
    const handleClick = (event: MouseEvent) => {
        event.preventDefault();
        onSearch(searchQuery);
    };

    const href = `${searchUrl}?q=${encodeURIComponent(searchQuery)}`;

    if (!isDesktop) {
        return (
            <LinkButton className="w-full" href={href} size="large" skeletonType="search" onClick={handleClick}>
                {t('View all results')}
            </LinkButton>
        );
    }

    return (
        <ExtendedNextLink
            className={AUTOCOMPLETE_SECTION_ACTION_TW_CLASS}
            href={href}
            skeletonType="search"
            onClick={handleClick}
        >
            {t('View all results')}
        </ExtendedNextLink>
    );
};
