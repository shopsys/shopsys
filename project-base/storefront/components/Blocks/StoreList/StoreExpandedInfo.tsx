import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { Infobox } from 'components/Basic/Infobox/Infobox';
import { OpeningHours } from 'components/Blocks/OpeningHours/OpeningHours';
import { Button } from 'components/Forms/Button/Button';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { StoreContact } from './StoreContact';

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

    return (
        // the spacing sits inside the collapsing box, so its height animates from 0 without a jump at the start and end;
        // the bottom padding adds up with the card one to match its side padding
        <AnimateCollapseDiv className="block!" keyName={keyName}>
            <div className="flex flex-col items-start gap-5 pt-5 pb-2.5">
                {!!store.specialMessage && <Infobox message={store.specialMessage} />}

                {store.description && <p className="text-sm" dangerouslySetInnerHTML={{ __html: store.description }} />}

                {store.phone || store.email ? <StoreContact email={store.email} phone={store.phone} /> : null}

                <div className="flex flex-col gap-2">
                    <p className="font-secondary text-text-default font-semibold">
                        {t('Opening hours', { ns: 'accessibility' })}
                    </p>

                    <OpeningHours
                        openingHours={store.openingHours}
                        pickupDate={
                            store.expectedDeliveryDate !== undefined
                                ? store.expectedDeliveryDate !== null
                                    ? new Date(store.expectedDeliveryDate)
                                    : null
                                : undefined
                        }
                    />
                </div>

                <div className="flex flex-wrap gap-2.5">
                    {shouldShowSelectButton && onSelectStoreCallback !== undefined && (
                        <Button
                            disabled={isSelected}
                            hasDisabledLook={isSelected}
                            size="small"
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
                        aria-label={t('Store detail for {{storeName}}', {
                            ns: 'accessibility',
                            storeName: store.name,
                        })}
                        href={store.slug}
                        size="small"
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
