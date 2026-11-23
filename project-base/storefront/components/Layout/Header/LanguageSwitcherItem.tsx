import { DomainConfig } from 'envConfig';
import { CheckmarkIcon } from 'components/Basic/Icon/CheckmarkIcon';
import { TypeHreflangLinksFragment } from 'graphql/requests/hreflangLinks/fragments/HreflangLinksFragment.generated';
import { getStringWithoutTrailingSlash } from 'utils/parsing/stringWIthoutSlash';

type LanguageSwitcherItemProps = {
    domain: DomainConfig;
    isCurrent: boolean;
    hreflangLinks?: TypeHreflangLinksFragment[];
};

export const LanguageSwitcherItem: FC<LanguageSwitcherItemProps> = ({ domain, isCurrent, hreflangLinks }) => {
    const language = new Intl.DisplayNames([domain.defaultLocale], { type: 'language' }).of(domain.defaultLocale);

    if (isCurrent) {
        return (
            <div
                aria-current="true"
                className="bg-secondary-50 rounded-detail flex items-center gap-2 px-3 py-2.5 text-sm font-semibold"
            >
                <span lang={domain.defaultLocale} className="capitalize">
                    {language}
                </span>
                <CheckmarkIcon aria-hidden="true" className="text-text-accent size-4" />
            </div>
        );
    }

    const homeUrl = getStringWithoutTrailingSlash(domain.url);
    const translation = hreflangLinks?.find(
        (link) => link.hreflang === domain.defaultLocale && link.href.startsWith(`${homeUrl}/`),
    );

    return (
        <a
            className="text-text-default hover:bg-secondary-50 hover:text-text-accent focus-visible:bg-secondary-50 active:bg-secondary-100 rounded-detail block px-3 py-2.5 text-sm font-semibold capitalize no-underline transition-colors focus-visible:outline-2 focus-visible:outline-current"
            href={translation?.href ?? homeUrl}
            hrefLang={domain.defaultLocale}
            lang={domain.defaultLocale}
        >
            {language}
        </a>
    );
};
