import { ChoiceIndicator } from 'components/Forms/Lib/ChoiceIndicator';
import { FIELD_BOX_ROW_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { TIDs } from 'cypress/tids';
import { twJoin } from 'tailwind-merge';
import { DeliveryAddressType } from 'types/customer';
import { DeleteAddressAction } from './Actions/DeleteAddressAction';
import { EditAddressAction } from './Actions/EditAddressAction';
import { SetDefaultAddressAction } from './Actions/SetDefaultAddressAction';
import { DeliveryAddressSummary } from './DeliveryAddressSummary';

type AddressListItemProps = {
    address: DeliveryAddressType;
    defaultDeliveryAddress: DeliveryAddressType | undefined;
    isSelected: boolean;
    onSelectAddress?: (address: DeliveryAddressType) => void;
    withEditAction: boolean;
};

export const AddressListItem: FC<AddressListItemProps> = ({
    address,
    defaultDeliveryAddress,
    isSelected,
    onSelectAddress,
    withEditAction,
}) => {
    const { canManagePersonalData } = useAuthorization();
    const isDefaultAddress = defaultDeliveryAddress?.uuid === address.uuid;
    const isSelectionMode = onSelectAddress !== undefined;
    const canEditInSelection = canManagePersonalData && withEditAction;

    return (
        <li
            data-tid={`${TIDs.blocks_addresslist_item_}${address.uuid}`}
            className={twJoin(
                'flex gap-x-4 gap-y-2 py-4 first:pt-0 last:pb-0',
                FIELD_BOX_ROW_CLASS_NAME,
                // the actions of a managed address wrap under it on a narrow screen, so the address keeps the width
                isSelectionMode ? 'items-start' : 'flex-col sm:flex-row sm:items-start',
            )}
        >
            {isSelectionMode ? (
                <button
                    aria-pressed={isSelected}
                    className="group -m-1 flex min-w-0 flex-1 cursor-pointer items-start gap-3 rounded-detail p-1 text-left outline-hidden focus-visible:bg-focus-background"
                    type="button"
                    onClick={() => onSelectAddress(address)}
                >
                    <ChoiceIndicator checked={isSelected} className="mt-0.5" inputType="radio" />

                    <DeliveryAddressSummary address={address} isDefault={isDefaultAddress} />
                </button>
            ) : (
                <DeliveryAddressSummary address={address} className="flex-1" isDefault={isDefaultAddress} />
            )}

            {isSelectionMode && canEditInSelection && <EditAddressAction address={address} className="-my-1" />}

            {!isSelectionMode && canManagePersonalData && (
                <div className="-my-1 flex shrink-0 items-center gap-1">
                    {!isDefaultAddress && <SetDefaultAddressAction address={address} />}

                    <EditAddressAction address={address} />

                    <DeleteAddressAction address={address} />
                </div>
            )}
        </li>
    );
};
