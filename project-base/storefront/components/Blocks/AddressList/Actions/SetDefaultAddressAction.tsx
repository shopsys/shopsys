import { Button } from 'components/Forms/Button/Button';
import { useSetDefaultDeliveryAddressMutation } from 'graphql/requests/customer/mutations/SetDefaultDeliveryAddressMutation.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { DeliveryAddressType } from 'types/customer';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { showErrorMessage } from 'utils/toasts/showErrorMessage';
import { showSuccessMessage } from 'utils/toasts/showSuccessMessage';

type SetDefaultAddressActionProps = {
    address: DeliveryAddressType;
};

export const SetDefaultAddressAction: FC<SetDefaultAddressActionProps> = ({ address }) => {
    const { t } = useTranslation();
    const [, setDefaultDeliveryAddress] = useSetDefaultDeliveryAddressMutation();
    // every address in the list has the same button, so its name says which address it sets
    const ariaLabel = `${t('Set as default')}: ${address.firstName} ${address.lastName}, ${address.street}, ${address.city}`;

    const setAddressAsDefault = async () => {
        const setDefaultDeliveryAddressResult = await setDefaultDeliveryAddress({ deliveryAddressUuid: address.uuid });

        if (setDefaultDeliveryAddressResult.error !== undefined) {
            showErrorMessage(
                t('There was an error while setting your delivery address as the default one'),
                GtmMessageOriginType.other,
            );
            return;
        }

        showSuccessMessage(t('Your delivery address has been set as default'));
    };

    return (
        <Button aria-label={ariaLabel} size="small" variant="outline" onClick={setAddressAsDefault}>
            {t('Set as default')}
        </Button>
    );
};
