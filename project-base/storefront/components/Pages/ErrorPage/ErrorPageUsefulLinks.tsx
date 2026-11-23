import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { HomeIcon } from 'components/Basic/Icon/HomeIcon';
import { MailIcon } from 'components/Basic/Icon/MailIcon';
import { MenuIcon } from 'components/Basic/Icon/MenuIcon';
import { StoreIcon } from 'components/Basic/Icon/StoreIcon';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { PageType } from 'store/slices/createPageLoadingStateSlice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { twMergeCustom } from 'utils/twMerge';

const ErrorPageNavigationLink: FC<{ item: ErrorPageNavigationItem }> = ({ item }) => {
    const Icon = item.icon;

    return (
        <ExtendedNextLink
            href={item.href}
            skeletonType={item.skeletonType}
            className={twMergeCustom(
                'group rounded-card border-background-more bg-background-more text-text-default flex h-full items-center gap-4 border p-4 no-underline transition-[transform,box-shadow,border-color,background-color,color] duration-200 ease-out hover:no-underline',
                'hover:border-border-less hover:bg-background-default hover:text-text-default',
                'motion-reduce:duration-0 pointer-fine:hover:-translate-y-0.5 pointer-fine:hover:shadow-[0_12px_24px_-18px_rgb(37_40_61/40%),0_4px_10px_-8px_rgb(37_40_61/24%)] motion-reduce:pointer-fine:hover:translate-y-0',
                'focus-visible:outline-border-default focus-visible:outline-2 focus-visible:-outline-offset-2',
            )}
        >
            <span className="rounded-detail bg-background-default text-text-accent flex size-10 shrink-0 items-center justify-center">
                <Icon className="size-5" />
            </span>

            <span className="min-w-0 flex-1">
                <span className="font-secondary block text-sm font-semibold">{item.title}</span>
                <span className="text-text-less mt-1 block text-sm leading-relaxed">{item.description}</span>
            </span>
        </ExtendedNextLink>
    );
};

const ErrorPageNavigation: FC<{ ariaLabel: string; items: readonly ErrorPageNavigationItem[] }> = ({
    ariaLabel,
    items,
}) => (
    <nav aria-label={ariaLabel} className="w-full text-left">
        <div className="mt-4 grid gap-3 md:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
            {items.map((item) => (
                <ErrorPageNavigationLink item={item} key={item.href} />
            ))}
        </div>
    </nav>
);

type ErrorPageNavigationItem = {
    href: string;
    title: string;
    description: string;
    icon: SvgFC;
    skeletonType?: PageType;
};

export const ErrorPageUsefulLinks: FC = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [homepageUrl, catalogUrl, storesUrl, contactFormUrl] = getInternationalizedStaticUrls(
        ['/', '/catalog', '/stores', '/contact-form'],
        url,
    );

    const navigationItems = [
        {
            href: homepageUrl,
            title: t('Back to shop'),
            description: t('Return to the homepage and continue from the start.'),
            icon: HomeIcon,
            skeletonType: 'homepage',
        },
        {
            href: catalogUrl,
            title: t('Shop by category'),
            description: t('Browse the catalog and find another route to the products.'),
            icon: MenuIcon,
            skeletonType: 'catalog',
        },
        {
            href: storesUrl,
            title: t('Stores'),
            description: t('Check store addresses and opening hours.'),
            icon: StoreIcon,
            skeletonType: 'stores',
        },
        {
            href: contactFormUrl,
            title: t('Write to us'),
            description: t('Tell us what went missing and we will help you find it.'),
            icon: MailIcon,
            skeletonType: 'contact',
        },
    ] as const satisfies readonly ErrorPageNavigationItem[];

    return <ErrorPageNavigation ariaLabel={t('Useful links for continuing shopping')} items={navigationItems} />;
};
