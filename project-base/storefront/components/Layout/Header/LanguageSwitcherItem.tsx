import { DomainConfig } from 'envConfig';
import { CheckmarkIcon } from 'components/Basic/Icon/CheckmarkIcon';
import { TypeHreflangLink } from 'graphql/types';

type LanguageSwitcherItemProps = {
    domain: DomainConfig;
    isCurrent: boolean;
    hreflangLinks?: TypeHreflangLink[];
};

export const LanguageSwitcherItem: FC<LanguageSwitcherItemProps> = ({ domain, isCurrent, hreflangLinks }) => {
    const language = new Intl.DisplayNames([domain.defaultLocale], { type: 'language' }).of(domain.defaultLocale);

    if (isCurrent) {
        return (
            <div
                aria-current="true"
                className="flex items-center gap-2 rounded-md bg-secondary-50 px-3 py-2.5 font-semibold text-sm"
            >
                <span lang={domain.defaultLocale} className="capitalize">
                    {language}
                </span>
                <CheckmarkIcon aria-hidden="true" className="size-4 text-text-accent" />
            </div>
        );
    }

    const homeUrl = domain.url.replace(/\/?$/, '/');
    const translation = hreflangLinks?.find(
        (link) => link.hreflang === domain.defaultLocale && link.href.startsWith(homeUrl),
    );

    return (
        <a
            className="block rounded-md px-3 py-2.5 font-semibold text-sm text-text-default capitalize no-underline transition-colors hover:bg-secondary-50 hover:text-text-accent focus-visible:bg-secondary-50 focus-visible:outline-2 focus-visible:outline-current active:bg-secondary-100"
            href={translation?.href ?? domain.url}
            hrefLang={domain.defaultLocale}
            lang={domain.defaultLocale}
        >
            {language}
        </a>
    );
};
