import { TIDs } from 'cypress/tids';
import { useSetDefaultDeliveryAddressMutation } from 'graphql/requests/customer/mutations/SetDefaultDeliveryAddressMutation.generated';
import { useEffect } from 'react';
import { DeliveryAddressType } from 'types/customer';
import { twMergeCustom } from 'utils/twMerge';
import { AddressListItem } from './AddressListItem';

type AddressListProps = {
    defaultDeliveryAddress: DeliveryAddressType | undefined;
    deliveryAddresses: DeliveryAddressType[];
    /**
     * Makes every address a choice that calls this when clicked; the actions that manage the addresses
     * (set as default, edit, delete) are then left out
     */
    onSelectAddress?: (address: DeliveryAddressType) => void;
    selectedAddressUuid?: string;
    /**
     * Offers the edit action next to each choice; a list inside a popup leaves it out, as the edit popup would replace it
     */
    withEditAction?: boolean;
};

export const AddressList: FC<AddressListProps> = ({
    defaultDeliveryAddress,
    deliveryAddresses,
    onSelectAddress,
    selectedAddressUuid,
    withEditAction = false,
    className,
}) => {
    const [, setDefaultDeliveryAddress] = useSetDefaultDeliveryAddressMutation();

    useEffect(() => {
        if (defaultDeliveryAddress === undefined && deliveryAddresses.length === 1) {
            setDefaultDeliveryAddress({ deliveryAddressUuid: deliveryAddresses[0].uuid });
        }
    }, [defaultDeliveryAddress, deliveryAddresses, setDefaultDeliveryAddress]);

    if (deliveryAddresses.length === 0) {
        return null;
    }

    return (
        // the list sits in a box bordered like a field (FIELD_BOX_CLASS_NAME), whose rows are its addresses
        <ul
            className={twMergeCustom('flex flex-col divide-y divide-border-less', className)}
            data-tid={TIDs.blocks_addresslist}
        >
            {deliveryAddresses.map((address) => (
                <AddressListItem
                    key={address.uuid}
                    address={address}
                    defaultDeliveryAddress={defaultDeliveryAddress}
                    isSelected={address.uuid === selectedAddressUuid}
                    withEditAction={withEditAction}
                    onSelectAddress={onSelectAddress}
                />
            ))}
        </ul>
    );
};
