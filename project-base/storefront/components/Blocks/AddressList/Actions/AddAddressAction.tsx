import { PlusIcon } from 'components/Basic/Icon/PlusIcon';
import { Button } from 'components/Forms/Button/Button';
import { getButtonIconClassName } from 'components/Forms/Button/buttonUtils';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { TIDs } from 'cypress/tids';
import dynamic from 'next/dynamic';
import { useSessionStore } from 'store/useSessionStore';
import { DeliveryAddressType } from 'types/customer';
import useTranslation from 'utils/i18n/useTranslationWrapper';

const DeliveryAddressPopup = dynamic(
    () => import('components/Blocks/Popup/DeliveryAddressPopup').then((component) => component.DeliveryAddressPopup),
    {
        ssr: false,
    },
);

type AddAddressActionProps = {
    /**
     * Receives the address created in the address popup, e.g. to select it for the order
     */
    onCreate?: (createdDeliveryAddress: DeliveryAddressType) => void;
    /**
     * The default "Add address" relies on the heading of the address list for its context,
     * so a place without such a heading names the delivery address in its label
     */
    label?: string;
};

/**
 * The place that renders it also aligns it (className), as it sits in a heading row, under a list or under a checkbox
 */
export const AddAddressAction: FC<AddAddressActionProps> = ({ onCreate, label, className }) => {
    const { t } = useTranslation();
    const { canManagePersonalData } = useAuthorization();
    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);

    const openAddDeliveryAddressPopup = () => updatePortalContent(<DeliveryAddressPopup onCreate={onCreate} />);

    if (!canManagePersonalData) {
        return null;
    }

    return (
        <Button
            aria-haspopup="dialog"
            className={className}
            size="small"
            tid={TIDs.blocks_addresslist_add_address_button}
            variant="outline"
            onClick={openAddDeliveryAddressPopup}
        >
            <PlusIcon aria-hidden="true" className={getButtonIconClassName('small')} />
            {label ?? t('Add address')}
        </Button>
    );
};
