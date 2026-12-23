import { CountBadge } from 'components/Basic/CountBadge/CountBadge';
import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { CompareIcon } from 'components/Basic/Icon/CompareIcon';
import { HeartIcon } from 'components/Basic/Icon/HeartIcon';
import { StoreIcon } from 'components/Basic/Icon/StoreIcon';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeProductListTypeEnum } from 'graphql/types';
import { PageType } from 'store/slices/createPageLoadingStateSlice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useProductListCount } from 'utils/productLists/useProductListCount';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

type SubMenuProps = {
    onNavigate: () => void;
};

export const SubMenu: FC<SubMenuProps> = ({ onNavigate }) => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [storesUrl, productComparisonUrl, wishlistUrl] = getInternationalizedStaticUrls(
        ['/stores', '/product-comparison', '/wishlist'],
        url,
    );
    const comparisonCount = useProductListCount(TypeProductListTypeEnum.Comparison);
    const wishlistCount = useProductListCount(TypeProductListTypeEnum.Wishlist);

    return (
        <div className="mt-auto">
            <div className="border-border-less mx-5 mt-5 border-t pt-5 pb-5">
                <p className="font-secondary text-text-less mb-3 text-xs font-semibold uppercase">{t('Quick links')}</p>

                <div className="flex flex-col gap-2">
                    <SubMenuItem
                        href={storesUrl}
                        icon={StoreIcon}
                        label={t('Stores')}
                        type="stores"
                        onNavigate={onNavigate}
                    />

                    <SubMenuItem
                        count={comparisonCount}
                        href={productComparisonUrl}
                        icon={CompareIcon}
                        label={t('Comparison')}
                        type="comparison"
                        onNavigate={onNavigate}
                    />

                    <SubMenuItem
                        count={wishlistCount}
                        href={wishlistUrl}
                        icon={HeartIcon}
                        label={t('Wishlist')}
                        type="wishlist"
                        onNavigate={onNavigate}
                    />
                </div>
            </div>
        </div>
    );
};

type SubMenuItemProps = {
    count?: number;
    href: string;
    icon: SvgFC;
    label: string;
    type: PageType;
    onNavigate: () => void;
};

const SubMenuItem: FC<SubMenuItemProps> = ({ count, href, icon: Icon, label, onNavigate, type }) => {
    return (
        <ExtendedNextLink
            passHref
            aria-label={count ? `${label} (${count})` : label}
            className="bg-background-more font-secondary text-text-default hover:bg-background-most hover:text-text-default active:bg-background-most flex min-h-12 items-center gap-3 rounded-md px-3 py-3 text-left text-base font-semibold no-underline transition-colors hover:no-underline"
            href={href}
            type={type}
            onNavigate={onNavigate}
        >
            <span className="relative shrink-0">
                <Icon className="size-6" />
                {!!count && (
                    <CountBadge
                        aria-hidden="true"
                        className="bg-icon-accent-red text-text-inverted absolute -top-2 -right-2"
                    >
                        {count}
                    </CountBadge>
                )}
            </span>

            {label}
        </ExtendedNextLink>
    );
};
