import { getPublicConfigProperty } from 'envConfig';
import * as Popover from '@radix-ui/react-popover';
import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { CheckmarkIcon } from 'components/Basic/Icon/CheckmarkIcon';
import { GlobeIcon } from 'components/Basic/Icon/GlobeIcon';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { TypeHreflangLink } from 'graphql/types';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { menuIconicItemLinkTwClass } from './MenuIconic/MenuIconicElements';

type LanguageSwitcherProps = {
    isCompact?: boolean;
    hreflangLinks?: TypeHreflangLink[];
};

export const LanguageSwitcher: FC<LanguageSwitcherProps> = ({ hreflangLinks, isCompact }) => {
    const currentDomain = useDomainConfig();
    const { defaultLocale } = currentDomain;
    const { t } = useTranslation();
    const [{ data }] = useSettingsQuery();
    const alternatives = getPublicConfigProperty('domains').filter((domain) =>
        data?.settings?.seo.alternativeDomainIds.includes(domain.domainId),
    );

    if (!alternatives.length) {
        return null;
    }

    const triggerLabel = `${t('Change language', { ns: 'accessibility' })}: ${defaultLocale.toUpperCase()}`;

    return (
        <Popover.Root>
            <Tooltip label={isCompact ? triggerLabel : undefined} placement="bottom">
                <Popover.Trigger
                    className={twJoin(
                        menuIconicItemLinkTwClass,
                        'group order-2 cursor-pointer',
                        !isCompact && 'max-vl:-my-2 max-vl:min-h-11 max-vl:w-auto max-vl:flex-row',
                    )}
                    aria-label={triggerLabel}
                >
                    <GlobeIcon aria-hidden="true" className="size-6" />
                    {!isCompact && (
                        <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
                            {defaultLocale.toUpperCase()}
                            <ArrowIcon
                                aria-hidden="true"
                                className="size-4 scale-150 group-data-[state=open]:rotate-180 motion-safe:transition-transform"
                            />
                        </span>
                    )}
                </Popover.Trigger>
            </Tooltip>
            <Popover.Portal>
                <Popover.Content
                    align="end"
                    aria-label={t('Change language', { ns: 'accessibility' })}
                    className="z-maximum grid w-52 gap-1 rounded-xl border border-border-less bg-background-default p-2 font-secondary shadow-xl"
                    sideOffset={8}
                >
                    {[currentDomain, ...alternatives].map((domain) => {
                        const homeUrl = domain.url.replace(/\/?$/, '/');
                        const translation = hreflangLinks?.find(
                            (link) => link.hreflang === domain.defaultLocale && link.href.startsWith(homeUrl),
                        );
                        const language = new Intl.DisplayNames([domain.defaultLocale], { type: 'language' }).of(
                            domain.defaultLocale,
                        );

                        if (domain.domainId === currentDomain.domainId) {
                            return (
                                <div
                                    key={domain.domainId}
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

                        return (
                            <a
                                key={domain.domainId}
                                className="block rounded-md px-3 py-2.5 font-semibold text-sm text-text-default capitalize no-underline transition-colors hover:bg-secondary-50 hover:text-text-accent focus-visible:bg-secondary-50 focus-visible:outline-2 focus-visible:outline-current active:bg-secondary-100"
                                href={translation?.href ?? domain.url}
                                hrefLang={domain.defaultLocale}
                                lang={domain.defaultLocale}
                            >
                                {language}
                            </a>
                        );
                    })}
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
};
