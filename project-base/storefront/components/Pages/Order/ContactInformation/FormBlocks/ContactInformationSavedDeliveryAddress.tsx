import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { AddAddressAction } from 'components/Blocks/AddressList/Actions/AddAddressAction';
import { AddressList } from 'components/Blocks/AddressList/AddressList';
import { DeliveryAddressSummary } from 'components/Blocks/AddressList/DeliveryAddressSummary';
import { Button } from 'components/Forms/Button/Button';
import { FIELD_BOX_CLASS_NAME, FIELD_BOX_ROW_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { TIDs } from 'cypress/tids';
import { AnimatePresence } from 'framer-motion';
import { useId, useRef, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { DeliveryAddressType } from 'types/customer';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

type ContactInformationSavedDeliveryAddressProps = {
    deliveryAddresses: DeliveryAddressType[];
    defaultDeliveryAddress: DeliveryAddressType | undefined;
    selectedDeliveryAddress: DeliveryAddressType | undefined;
    onSelectDeliveryAddress: (deliveryAddress: DeliveryAddressType) => void;
};

/**
 * Shows the address selected for the order in a box bordered like a field, with a Change button that opens
 * the saved addresses in its place, like the change of transport and payment; adding or editing an address
 * opens the address popup
 */
export const ContactInformationSavedDeliveryAddress: FC<ContactInformationSavedDeliveryAddressProps> = ({
    deliveryAddresses,
    defaultDeliveryAddress,
    selectedDeliveryAddress,
    onSelectDeliveryAddress,
}) => {
    const { t } = useTranslation();
    const selectedDeliveryAddressId = useId();
    const [isDeliveryAddressListOpen, setIsDeliveryAddressListOpen] = useState(false);
    const [isSelectedDeliveryAddressHighlighted, setIsSelectedDeliveryAddressHighlighted] = useState(false);
    // the list and the selected address with its Change button replace each other,
    // so the focus moves to the one that appears as soon as it is rendered
    const pendingFocusRef = useRef<'deliveryAddressList' | 'changeButton' | null>(null);

    const selectDeliveryAddress = (deliveryAddress: DeliveryAddressType) => {
        setIsSelectedDeliveryAddressHighlighted(deliveryAddress.uuid !== selectedDeliveryAddress?.uuid);
        onSelectDeliveryAddress(deliveryAddress);
        closeDeliveryAddressList();
    };

    const openDeliveryAddressList = () => {
        pendingFocusRef.current = 'deliveryAddressList';
        setIsSelectedDeliveryAddressHighlighted(false);
        setIsDeliveryAddressListOpen(true);
    };

    const closeDeliveryAddressList = () => {
        pendingFocusRef.current = 'changeButton';
        setIsDeliveryAddressListOpen(false);
    };

    const focusSelectedChoiceWhenRendered = (deliveryAddressList: HTMLDivElement | null) => {
        if (!deliveryAddressList || pendingFocusRef.current !== 'deliveryAddressList') {
            return;
        }

        pendingFocusRef.current = null;
        deliveryAddressList.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus();
    };

    // Button does not forward its ref, so the row looks the button up
    const focusChangeButtonWhenRendered = (selectedDeliveryAddressRow: HTMLDivElement | null) => {
        if (!selectedDeliveryAddressRow || pendingFocusRef.current !== 'changeButton') {
            return;
        }

        pendingFocusRef.current = null;
        selectedDeliveryAddressRow.querySelector('button')?.focus();
    };

    if (deliveryAddresses.length === 0) {
        return (
            <AddAddressAction
                className="self-start"
                label={t('Add new delivery address')}
                onCreate={selectDeliveryAddress}
            />
        );
    }

    if (!isDeliveryAddressListOpen && !selectedDeliveryAddress) {
        return null;
    }

    return (
        // a different address picked in the list is briefly highlighted where the list closes
        <div
            className={twMergeCustom(
                FIELD_BOX_CLASS_NAME,
                // the padding is inside the collapsing parts, as they clip their content, so the halo of the first choice and the focus rings at the edges are not cut off
                'py-0',
                !isDeliveryAddressListOpen && isSelectedDeliveryAddressHighlighted && 'animate-highlight-fade',
            )}
        >
            <AnimatePresence initial={false}>
                {isDeliveryAddressListOpen && (
                    <AnimateCollapseDiv key="delivery-address-list" className="block!">
                        <div ref={focusSelectedChoiceWhenRendered} className="flex flex-col gap-4 py-4">
                            <AddressList
                                withEditAction
                                defaultDeliveryAddress={defaultDeliveryAddress}
                                deliveryAddresses={deliveryAddresses}
                                selectedAddressUuid={selectedDeliveryAddress?.uuid}
                                onSelectAddress={selectDeliveryAddress}
                            />

                            <div
                                className={twJoin(
                                    'flex flex-wrap justify-between gap-3 border-border-less border-t pt-4',
                                    FIELD_BOX_ROW_CLASS_NAME,
                                )}
                            >
                                <Button size="small" variant="outline" onClick={closeDeliveryAddressList}>
                                    {t('Cancel')}
                                </Button>

                                <AddAddressAction onCreate={selectDeliveryAddress} />
                            </div>
                        </div>
                    </AnimateCollapseDiv>
                )}

                {!isDeliveryAddressListOpen && selectedDeliveryAddress && (
                    <AnimateCollapseDiv key="selected-delivery-address" className="block!">
                        <div
                            ref={focusChangeButtonWhenRendered}
                            className={twJoin('flex items-start justify-between gap-4 py-4', FIELD_BOX_ROW_CLASS_NAME)}
                            data-tid={TIDs.contact_information_selected_delivery_address}
                        >
                            <div className="min-w-0" id={selectedDeliveryAddressId}>
                                <DeliveryAddressSummary address={selectedDeliveryAddress} />
                            </div>

                            {/* the focus returns here after a choice, so the button also reads out the address */}
                            <Button
                                aria-describedby={selectedDeliveryAddressId}
                                aria-label={t('Change delivery address', { ns: 'accessibility' })}
                                className="shrink-0"
                                size="small"
                                tid={TIDs.contact_information_change_delivery_address_button}
                                variant="outline"
                                onClick={openDeliveryAddressList}
                            >
                                {t('Change')}
                            </Button>
                        </div>
                    </AnimateCollapseDiv>
                )}
            </AnimatePresence>
        </div>
    );
};
