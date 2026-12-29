import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { Image } from 'components/Basic/Image/Image';
import { TIDs } from 'cypress/tids';
import { AnimatePresence } from 'framer-motion';
import { TypeTransportWithAvailablePaymentsFragment } from 'graphql/requests/transports/fragments/TransportWithAvailablePaymentsFragment.generated';
import { KeyboardEvent, MouseEvent } from 'react';
import { twJoin } from 'tailwind-merge';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getImageAlt } from 'utils/imageAltText';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { TransportListItem } from './TransportSelectListItem';
import { getTransportGroupPrice, isTransportSelectableInCart } from './transportGroupUtils';

type ChangeTransport = (
    updatedTransportUuid: string | null,
    event: KeyboardEvent<HTMLInputElement> | MouseEvent<HTMLInputElement>,
) => void;

type TransportGroupListItemProps = {
    group: NonNullable<TypeTransportWithAvailablePaymentsFragment['group']>;
    transports: TypeTransportWithAvailablePaymentsFragment[];
    isSelected: boolean;
    isTransportSelectionLoading: boolean;
    pickupPlace: StoreOrPacketeryPoint | null;
    changeTransport: ChangeTransport;
    toggleSelectedTransportGroup: (transportGroupUuid: string) => void;
};

type TransportGroupIconProps = {
    group: NonNullable<TypeTransportWithAvailablePaymentsFragment['group']>;
    isOnGreyBackground?: boolean;
};

const TransportGroupIcon: FC<TransportGroupIconProps> = ({ group, isOnGreyBackground }) => {
    const wrapperClassName = twJoin(
        'text-icon-accent flex h-10 w-14 min-w-14 items-center justify-center rounded-xl',
        isOnGreyBackground ? 'bg-background-default' : 'bg-background-more',
    );

    if (!group.mainImage) {
        return null;
    }

    return (
        <span className={wrapperClassName}>
            <Image
                alt={getImageAlt(group.mainImage.name, group.name)}
                className="h-6 object-contain object-center mix-blend-multiply"
                height={24}
                src={group.mainImage.url}
                width={40}
            />
        </span>
    );
};

export const TransportGroupListItem: FC<TransportGroupListItemProps> = ({
    group,
    transports,
    isSelected,
    isTransportSelectionLoading,
    pickupPlace,
    changeTransport,
    toggleSelectedTransportGroup,
}) => {
    const { t } = useTranslation();
    const formatPrice = useFormatPrice();
    const groupPrice = getTransportGroupPrice(transports);
    const isGroupUnavailable = !transports.some(isTransportSelectableInCart);
    const transportGroupButtonId = `transport-group-${group.uuid}`;
    const transportGroupPanelId = `transport-group-panel-${group.uuid}`;

    return (
        <li
            key={group.uuid}
            className={twJoin(
                'group mb-4 overflow-hidden rounded-xl border transition last:mb-0',
                isSelected
                    ? 'border-border-less bg-background-default'
                    : 'bg-background-more hover:border-border-less hover:bg-background-default border-transparent',
            )}
        >
            <button
                aria-controls={transportGroupPanelId}
                aria-expanded={isSelected}
                className="vl:px-5 flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-4 transition disabled:pointer-events-none disabled:opacity-50"
                data-tid={TIDs.transport_group_button}
                disabled={isTransportSelectionLoading}
                id={transportGroupButtonId}
                type="button"
                onClick={() => toggleSelectedTransportGroup(group.uuid)}
            >
                <span className="flex min-w-0 items-center gap-4">
                    <TransportGroupIcon group={group} isOnGreyBackground={!isSelected} />

                    <span className="flex min-w-0 flex-col text-left">
                        <span className="font-secondary text-text-default text-base font-semibold">{group.name}</span>

                        {isGroupUnavailable && (
                            <span className="text-sm text-text-less">
                                {t('Not available for the products in your cart')}
                            </span>
                        )}

                        {groupPrice !== null && (
                            <span className="font-secondary text-text-less text-sm font-semibold">
                                {groupPrice.shouldDisplayFromPrefix && `${t('from')} `}
                                {formatPrice(groupPrice.price, { explicitZero: groupPrice.shouldDisplayFromPrefix })}
                            </span>
                        )}
                    </span>
                </span>

                <span
                    aria-hidden="true"
                    className={twJoin(
                        'text-icon-accent flex size-5 min-w-5 items-center justify-center transition',
                        isSelected && 'rotate-180',
                    )}
                >
                    <ArrowIcon className="size-5" />
                </span>
            </button>

            <AnimatePresence initial={false}>
                {isSelected && (
                    <AnimateCollapseDiv
                        aria-labelledby={transportGroupButtonId}
                        className="relative block!"
                        id={transportGroupPanelId}
                        keyName={transportGroupPanelId}
                        tid={TIDs.transport_group_panel}
                    >
                        <ul className="vl:px-5 vl:pb-5 px-4 pb-4">
                            {transports.map((transportItem) => (
                                <TransportListItem
                                    hasGreyBackground
                                    key={transportItem.uuid}
                                    changeTransport={changeTransport}
                                    disabled={
                                        isTransportSelectionLoading || !isTransportSelectableInCart(transportItem)
                                    }
                                    pickupPlace={pickupPlace}
                                    transport={transportItem}
                                />
                            ))}
                        </ul>
                    </AnimateCollapseDiv>
                )}
            </AnimatePresence>
        </li>
    );
};
