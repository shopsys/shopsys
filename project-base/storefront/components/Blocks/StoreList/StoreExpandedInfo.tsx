import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { StoreIcon } from 'components/Basic/Icon/StoreIcon';
import { Infobox } from 'components/Basic/Infobox/Infobox';
import { OpeningHours } from 'components/Blocks/OpeningHours/OpeningHours';
import { Button } from 'components/Forms/Button/Button';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { TIDs } from 'cypress/tids';
import { MouseEvent } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { StoreContact } from './StoreContact';
import { StoreInfoRow } from './StoreInfoRow';

type StoreExpandedInfoProps = {
    store: StoreOrPacketeryPoint;
    pickupDate: Date | null | undefined;
    isSelected: boolean;
    isDescriptionVisible: boolean;
    keyName: string;
    shouldShowSelectButton: boolean;
    onSelectStoreCallback?: (storeUuid: string | null) => void;
};

export const StoreExpandedInfo: FC<StoreExpandedInfoProps> = ({
    store,
    pickupDate,
    isSelected,
    isDescriptionVisible,
    keyName,
    shouldShowSelectButton,
    onSelectStoreCallback,
}) => {
    const { t } = useTranslation();

    const selectStore = (event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onSelectStoreCallback?.(store.identifier);
    };

    return (
        <AnimateCollapseDiv className="block!" keyName={keyName}>
            <div className="vl:px-5 vl:pb-5 flex flex-col gap-4 px-4 pb-4">
                {!!store.specialMessage && (
                    <div className="-mx-3">
                        <Infobox message={store.specialMessage} />
                    </div>
                )}

                <OpeningHours openingHours={store.openingHours} pickupDate={pickupDate} />

                <div className="border-border-less border-t pt-4">
                    <StoreContact store={store} />
                </div>

                {isDescriptionVisible && !!store.description && (
                    <div className="border-border-less border-t pt-4">
                        <StoreInfoRow
                            Icon={StoreIcon}
                            text={store.description}
                            title={t('Store description')}
                            TitleTag="h3"
                        />
                    </div>
                )}

                {shouldShowSelectButton && (
                    <Button
                        className="min-h-10.5 w-full"
                        disabled={isSelected}
                        hasDisabledLook={isSelected}
                        size="large"
                        tid={TIDs.store_select_button}
                        onClick={selectStore}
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
                    className="min-h-10.5 w-full"
                    href={store.slug}
                    size="large"
                    tid={TIDs.store_detail_link}
                    type="store"
                    variant="secondary"
                >
                    {t('Store detail')}
                </LinkButton>
            </div>
        </AnimateCollapseDiv>
    );
};
