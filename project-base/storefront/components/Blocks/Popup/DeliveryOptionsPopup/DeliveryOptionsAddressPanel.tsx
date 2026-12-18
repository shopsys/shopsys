import { TypeProductDeliveryOptionFragment } from 'graphql/requests/transports/fragments/ProductDeliveryOptionFragment.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { DeliveryOptionRow } from './DeliveryOptionRow';

type DeliveryOptionsAddressPanelProps = {
    deliveryOptions: TypeProductDeliveryOptionFragment[];
};

export const DeliveryOptionsAddressPanel: FC<DeliveryOptionsAddressPanelProps> = ({ deliveryOptions }) => {
    const { t } = useTranslation();

    if (deliveryOptions.length === 0) {
        return <p className="text-text-less text-sm">{t('Delivery to address is not available for this product.')}</p>;
    }

    return (
        <ul className="divide-border-less flex flex-col divide-y">
            {deliveryOptions.map((deliveryOption) => (
                <li key={deliveryOption.transport.uuid}>
                    <DeliveryOptionRow deliveryOption={deliveryOption} />
                </li>
            ))}
        </ul>
    );
};
