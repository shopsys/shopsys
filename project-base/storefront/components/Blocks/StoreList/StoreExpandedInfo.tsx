import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { ClockIcon } from 'components/Basic/Icon/ClockIcon';
import { InfoIcon } from 'components/Basic/Icon/InfoIcon';
import { NavigationIcon } from 'components/Basic/Icon/NavigationIcon';
import { Infobox } from 'components/Basic/Infobox/Infobox';
import { OpeningHours } from 'components/Blocks/OpeningHours/OpeningHours';
import { Button } from 'components/Forms/Button/Button';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getNavigationUrl } from 'utils/map/getNavigationUrl';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { StoreContact } from './StoreContact';
import { getStorePoint } from './useStoreListMapFocus';

type StoreExpandedInfoProps = {
    store: StoreOrPacketeryPoint;
    isSelected: boolean;
    keyName: string;
    shouldShowSelectButton: boolean;
    onSelectStoreCallback?: (storeUuid: string | null) => void;
};

export const StoreExpandedInfo: FC<StoreExpandedInfoProps> = ({
    store,
    isSelected,
    keyName,
    shouldShowSelectButton,
    onSelectStoreCallback,
}) => {
    const { t } = useTranslation();
    const hasContact = !!store.phone || !!store.email;
    const pickupDate =
        typeof store.expectedDeliveryDate === 'string'
            ? new Date(store.expectedDeliveryDate)
            : store.expectedDeliveryDate;
    const navigationDestination =
        getStorePoint(store) ?? `${store.street}, ${store.postcode} ${store.city}, ${store.country.name}`;

    return (
        <AnimateCollapseDiv className="block! pt-5" keyName={keyName}>
            <div className="flex flex-col items-start gap-5">
                {!!store.specialMessage && <Infobox message={store.specialMessage} />}

                <div className="flex w-full flex-col gap-3.5">
                    <StoreInfoRow Icon={ClockIcon}>
                        <OpeningHours openingHours={store.openingHours} pickupDate={pickupDate} variant="table" />
                    </StoreInfoRow>

                    {hasContact && (
                        <StoreContact
                            className="flex items-start gap-3.5"
                            email={store.email}
                            iconClassName="text-icon-accent"
                            linkClassName="gap-3"
                            phone={store.phone}
                        />
                    )}

                    {store.description && (
                        <StoreInfoRow Icon={InfoIcon}>
                            <p className="text-sm" dangerouslySetInnerHTML={{ __html: store.description }} />
                        </StoreInfoRow>
                    )}
                </div>

                <div className="flex w-full flex-wrap gap-2.5">
                    {shouldShowSelectButton && onSelectStoreCallback !== undefined && (
                        <Button
                            className="w-full"
                            disabled={isSelected}
                            hasDisabledLook={isSelected}
                            size="large"
                            tid={TIDs.store_select_button}
                            onClick={(event) => {
                                event.stopPropagation();
                                onSelectStoreCallback(store.identifier);
                            }}
                            onKeyDown={(event) => event.stopPropagation()}
                        >
                            {isSelected ? t('Selected store') : t('Select store')}
                        </Button>
                    )}

                    <LinkButton
                        aria-label={t('Navigate to {{storeName}}', { ns: 'accessibility', storeName: store.name })}
                        className="flex-1"
                        href={getNavigationUrl(navigationDestination)}
                        size="large"
                        target="_blank"
                        tid={TIDs.store_navigation_link}
                    >
                        <NavigationIcon className="size-5" />
                        {t('Navigate')}
                    </LinkButton>

                    <LinkButton
                        aria-label={t('Store detail for {{storeName}}', {
                            ns: 'accessibility',
                            storeName: store.name,
                        })}
                        className="flex-1"
                        href={store.slug}
                        size="large"
                        tid={TIDs.store_detail_link}
                        type="store"
                        variant="secondary"
                    >
                        {t('Store detail')}
                    </LinkButton>
                </div>
            </div>
        </AnimateCollapseDiv>
    );
};

const StoreInfoRow: FC<{ Icon: SvgFC }> = ({ Icon, children }) => (
    <div className="flex gap-3">
        <Icon aria-hidden="true" className="text-icon-accent size-5 shrink-0" />
        <div className="min-w-0 flex-1">{children}</div>
    </div>
);
