import { getPublicConfigProperty } from 'envConfig';
import * as Popover from '@radix-ui/react-popover';
import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { GlobeIcon } from 'components/Basic/Icon/GlobeIcon';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeHreflangLinksFragment } from 'graphql/requests/hreflangLinks/fragments/HreflangLinksFragment.generated';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { LanguageSwitcherItem } from './LanguageSwitcherItem';
import { menuIconicItemLinkTwClass } from './MenuIconic/MenuIconicElements';

type LanguageSwitcherProps = {
    isCompact?: boolean;
    hreflangLinks?: TypeHreflangLinksFragment[];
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
                    className="z-maximum border-border-less bg-background-default font-secondary rounded-card grid w-52 gap-1 border p-2 shadow-xl"
                    sideOffset={8}
                >
                    {[currentDomain, ...alternatives].map((domain) => (
                        <LanguageSwitcherItem
                            key={domain.domainId}
                            domain={domain}
                            hreflangLinks={hreflangLinks}
                            isCurrent={domain.domainId === currentDomain.domainId}
                        />
                    ))}
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
};
