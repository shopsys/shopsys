import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { ArrowSecondaryIcon } from 'components/Basic/Icon/ArrowSecondaryIcon';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import type { MouseEvent } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

type AutocompleteAllResultsLinkProps = {
    searchQuery: string;
    onSearch: (query: string) => void;
};

/**
 * The popup shows only the first results of every section, the search page shows all of them. The link stays at the
 * bottom of the popup when its results scroll. On a phone its bar reaches the edges of the popup, so the chips that
 * scroll up to those edges do not show beside it.
 */
export const AutocompleteAllResultsLink: FC<AutocompleteAllResultsLinkProps> = ({ searchQuery, onSearch }) => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [searchUrl] = getInternationalizedStaticUrls(['/search'], url);

    // The link keeps its address for a new tab, a plain click goes the way of a submitted search, which remembers it.
    const handleClick = (event: MouseEvent) => {
        event.preventDefault();
        onSearch(searchQuery);
    };

    return (
        <div className="bg-background-default vl:mx-0 vl:px-0 sticky -bottom-5 -mx-5 -mb-5 px-5">
            <div className="border-border-less flex justify-center border-t py-4">
                <ExtendedNextLink
                    data-autocomplete-item
                    className="group font-secondary text-link-default hover:text-link-hovered flex w-fit items-center gap-2 text-sm font-semibold"
                    href={`${searchUrl}?q=${encodeURIComponent(searchQuery)}`}
                    skeletonType="search"
                    onClick={handleClick}
                >
                    {t('View all results')}
                    <ArrowSecondaryIcon className="size-3 -rotate-90 transition-transform group-hover:translate-x-0.5" />
                </ExtendedNextLink>
            </div>
        </div>
    );
};
