import { PencilIcon } from 'components/Basic/Icon/PencilIcon';
import { IconButton } from 'components/Forms/Button/IconButton';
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

type EditAddressActionProps = {
    address: DeliveryAddressType;
    className?: string;
};

export const EditAddressAction: FC<EditAddressActionProps> = ({ address, className }) => {
    const { t } = useTranslation();
    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);

    const openEditDeliveryAddressPopup = () => updatePortalContent(<DeliveryAddressPopup deliveryAddress={address} />);

    return (
        <IconButton
            Icon={PencilIcon}
            aria-haspopup="dialog"
            ariaLabel={t('Edit this delivery address', { ns: 'accessibility' })}
            className={className}
            iconClassName="size-5"
            shape="rounded"
            size="small"
            title={t('Edit address')}
            tooltipLabel={t('Edit address')}
            variant="ghost"
            onClick={openEditDeliveryAddressPopup}
        />
    );
};
