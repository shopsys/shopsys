import { ContactInformationDeliveryAddress } from 'components/Pages/Order/ContactInformation/FormBlocks/ContactInformationDeliveryAddress';
import { ContactInformationPersonalInformation } from 'components/Pages/Order/ContactInformation/FormBlocks/ContactInformationPersonalInformation';
import { twJoin } from 'tailwind-merge';
import { useCurrentCart } from 'utils/cart/useCurrentCart';
import { isEmailTransport } from 'utils/packetery';
import { ContactInformationBillingAddress } from './FormBlocks/ContactInformationBillingAddress';
import { ContactInformationOptions } from './FormBlocks/ContactInformationOptions';

export const ContactInformationFormContent: FC = () => {
    const { transport } = useCurrentCart();
    const isDeliveryByEmail = isEmailTransport(transport?.transportTypeCode);

    return (
        <>
            <ContactInformationPersonalInformation />

            <ContactInformationBillingAddress />

            {!isDeliveryByEmail && <ContactInformationDeliveryAddress />}

            {/* the options follow the checkbox of the delivery address as one group of checkboxes */}
            <ContactInformationOptions className={twJoin(!isDeliveryByEmail && 'not-first:pt-0')} />
        </>
    );
};
