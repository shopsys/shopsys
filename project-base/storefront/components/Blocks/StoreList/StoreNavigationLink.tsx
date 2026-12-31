import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { NavigationIcon } from 'components/Basic/Icon/NavigationIcon';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getNavigationUrl } from 'utils/map/getNavigationUrl';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { getStorePoint } from './useStoreListMapFocus';

export type NavigationStore = Pick<
    StoreOrPacketeryPoint,
    'name' | 'latitude' | 'longitude' | 'street' | 'postcode' | 'city' | 'country'
>;

type StoreNavigationLinkProps = {
    store: NavigationStore;
    isButton?: boolean;
    iconClassName?: string;
};

export const StoreNavigationLink: FC<StoreNavigationLinkProps> = ({
    store,
    isButton = false,
    iconClassName,
    className,
}) => {
    const { t } = useTranslation();
    const destination =
        getStorePoint(store) ?? `${store.street}, ${store.postcode} ${store.city}, ${store.country.name}`;
    const linkProps = {
        'aria-label': t('Navigate to the store {{storeName}}', { ns: 'accessibility', storeName: store.name }),
        className,
        href: getNavigationUrl(destination),
        target: '_blank',
        tid: TIDs.store_navigation_link,
    };
    const content = (
        <>
            <NavigationIcon className={iconClassName} />
            {t('Navigate to the store')}
        </>
    );

    return isButton ? (
        <LinkButton size="large" {...linkProps}>
            {content}
        </LinkButton>
    ) : (
        <ExtendedNextLink {...linkProps}>{content}</ExtendedNextLink>
    );
};
