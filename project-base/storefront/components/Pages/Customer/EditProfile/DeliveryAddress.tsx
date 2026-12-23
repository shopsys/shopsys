import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { DeliveryAddressIcon } from 'components/Basic/Icon/DeliveryAddressIcon';
import { AddAddressAction } from 'components/Blocks/AddressList/Actions/AddAddressAction';
import { AddressList } from 'components/Blocks/AddressList/AddressList';
import { FormBlockWrapper, FormHeading } from 'components/Forms/Form/Form';
import { FIELD_BOX_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { twJoin } from 'tailwind-merge';
import { DeliveryAddressType } from 'types/customer';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type DeliveryAddressProps = {
    defaultDeliveryAddress: DeliveryAddressType | undefined;
    deliveryAddresses: DeliveryAddressType[];
};

export const DeliveryAddress: FC<DeliveryAddressProps> = ({ defaultDeliveryAddress, deliveryAddresses }) => {
    const { t } = useTranslation();

    return (
        // the add action sits in the heading row and the list wraps under them, the legend has to stay
        // a direct child of the fieldset to name it, so the fieldset wraps instead of a row around the legend
        <FormBlockWrapper className="flex-row flex-wrap items-center justify-between gap-x-4">
            <FormHeading>{t('Delivery address')}</FormHeading>

            <AddAddressAction />

            {deliveryAddresses.length > 0 ? (
                <AddressList
                    className={twJoin('w-full', FIELD_BOX_CLASS_NAME)}
                    defaultDeliveryAddress={defaultDeliveryAddress}
                    deliveryAddresses={deliveryAddresses}
                />
            ) : (
                <EmptyState
                    className="w-full"
                    description={t('Save an address to choose it quickly when you order.')}
                    icon={DeliveryAddressIcon}
                    size="compact"
                    title={t('You have no saved delivery addresses')}
                />
            )}
        </FormBlockWrapper>
    );
};
