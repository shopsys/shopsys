import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { CheckboxControlled } from 'components/Forms/Checkbox/CheckboxControlled';
import { FormBlockWrapper, FormHeading } from 'components/Forms/Form/Form';
import { FormLine } from 'components/Forms/Lib/FormLine';
import { FormLineError } from 'components/Forms/Lib/FormLineError';
import { useContactInformationFormMeta } from 'components/Pages/Order/ContactInformation/contactInformationFormMeta';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useCurrentCustomerData } from 'connectors/customer/CurrentCustomer';
import { AnimatePresence } from 'framer-motion';
import { ChangeEventHandler, useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { ContactInformation } from 'store/slices/createContactInformationSlice';
import { usePersistStore } from 'store/usePersistStore';
import { twJoin } from 'tailwind-merge';
import { DeliveryAddressType } from 'types/customer';
import { useIsUserLoggedIn } from 'utils/auth/useIsUserLoggedIn';
import { useCurrentCart } from 'utils/cart/useCurrentCart';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { ContactInformationDeliveryAddressForm } from './ContactInformationDeliveryAddressForm';
import { ContactInformationDeliveryPickUpAddress } from './ContactInformationDeliveryPickUpAddress';
import { ContactInformationDeliveryPickUpForm } from './ContactInformationDeliveryPickUpForm';
import { ContactInformationSavedDeliveryAddress } from './ContactInformationSavedDeliveryAddress';

export const ContactInformationDeliveryAddress: FC = () => {
    const updateContactInformation = usePersistStore((store) => store.updateContactInformation);
    const { t } = useTranslation();
    const { pickupPlace } = useCurrentCart();
    const user = useCurrentCustomerData();
    const formProviderMethods = useFormContext<ContactInformation>();
    const formMeta = useContactInformationFormMeta();
    const [isDeliveryAddressDifferentFromBilling, deliveryAddressUuid] = useWatch({
        name: [formMeta.fields.isDeliveryAddressDifferentFromBilling.name, formMeta.fields.deliveryAddressUuid.name],
        control: formProviderMethods.control,
    });
    const isUserLoggedIn = useIsUserLoggedIn();
    const { canManagePersonalData } = useAuthorization();
    const { clearErrors, getValues, reset, setValue } = formProviderMethods;
    const deliveryAddressUuidFieldName = formMeta.fields.deliveryAddressUuid.name;
    const deliveryAddressUuidError = formProviderMethods.formState.errors.deliveryAddressUuid;
    const defaultDeliveryAddressUuid = user?.defaultDeliveryAddress?.uuid;
    const firstDeliveryAddressUuid = user?.deliveryAddresses[0]?.uuid;
    const selectedDeliveryAddress = user?.deliveryAddresses.find((address) => address.uuid === deliveryAddressUuid);
    const isSavedDeliveryAddressChoice = !pickupPlace && isUserLoggedIn;

    const selectDeliveryAddressForOrder = (deliveryAddress: DeliveryAddressType) => {
        const deliveryAddressContactInformation = mapSelectedDeliveryAddressToContactInformation(deliveryAddress);

        reset({ ...getValues(), ...deliveryAddressContactInformation }, { keepErrors: true, keepDirty: true });
        clearErrors(deliveryAddressUuidFieldName);
        updateContactInformation(deliveryAddressContactInformation);
    };

    const toggleDeliveryAddressDifferentFromBilling: ChangeEventHandler<HTMLInputElement> = (event) => {
        updateContactInformation({ isDeliveryAddressDifferentFromBilling: event.target.checked });

        if (!event.target.checked) {
            clearErrors(deliveryAddressUuidFieldName);
        }
    };

    useEffect(() => {
        const deliveryAddressUuidToSelect = defaultDeliveryAddressUuid ?? firstDeliveryAddressUuid ?? '';

        if (deliveryAddressUuid) {
            if (!isUserLoggedIn || pickupPlace || user === undefined || user === null) {
                return;
            }

            const isSelectedDeliveryAddressAvailable = user.deliveryAddresses.some((deliveryAddress) => {
                return deliveryAddress.uuid === deliveryAddressUuid;
            });

            if (isSelectedDeliveryAddressAvailable) {
                return;
            }

            setValue(deliveryAddressUuidFieldName, deliveryAddressUuidToSelect, {
                shouldValidate: isDeliveryAddressDifferentFromBilling,
            });
            updateContactInformation({ deliveryAddressUuid: deliveryAddressUuidToSelect });

            return;
        }

        if (deliveryAddressUuidToSelect) {
            setValue(deliveryAddressUuidFieldName, deliveryAddressUuidToSelect, { shouldValidate: true });
            updateContactInformation({ deliveryAddressUuid: deliveryAddressUuidToSelect });
        }
    }, [
        defaultDeliveryAddressUuid,
        firstDeliveryAddressUuid,
        deliveryAddressUuid,
        deliveryAddressUuidFieldName,
        isDeliveryAddressDifferentFromBilling,
        isUserLoggedIn,
        pickupPlace,
        setValue,
        updateContactInformation,
        user,
    ]);

    return (
        <FormBlockWrapper>
            <FormHeading>{pickupPlace ? t('Personal pickup') : ''}</FormHeading>

            <ContactInformationDeliveryPickUpAddress />

            {/* the gaps are inside the animated height, so the expanded form opens and closes smoothly
                and is followed by the section gap, the next options then start a new group;
                below the pickup place card the checkboxes start after the section gap too, like below the billing address */}
            <div className={twJoin(!!pickupPlace && 'pt-5')}>
                <CheckboxControlled
                    control={formProviderMethods.control}
                    formName={formMeta.formName}
                    name={formMeta.fields.isDeliveryAddressDifferentFromBilling.name}
                    render={(checkbox) => <FormLine>{checkbox}</FormLine>}
                    checkboxProps={{
                        label: formMeta.fields.isDeliveryAddressDifferentFromBilling.label,
                    }}
                    onChange={toggleDeliveryAddressDifferentFromBilling}
                />

                <AnimatePresence initial={false}>
                    {isDeliveryAddressDifferentFromBilling && (
                        <AnimateCollapseDiv className="block!">
                            {/* the saved address belongs to the checkbox, so it follows it closely,
                                the fields of a new address start after the field gap */}
                            <div className={twJoin('pb-5', isSavedDeliveryAddressChoice ? 'pt-3' : 'pt-5')}>
                                {isSavedDeliveryAddressChoice && (
                                    <div
                                        className="flex flex-col gap-2"
                                        id={`${formMeta.formName}-${deliveryAddressUuidFieldName}`}
                                    >
                                        <ContactInformationSavedDeliveryAddress
                                            defaultDeliveryAddress={user?.defaultDeliveryAddress}
                                            deliveryAddresses={user?.deliveryAddresses ?? []}
                                            selectedDeliveryAddress={selectedDeliveryAddress}
                                            onSelectDeliveryAddress={selectDeliveryAddressForOrder}
                                        />

                                        {deliveryAddressUuidError?.message !== undefined && (
                                            <FormLineError error={deliveryAddressUuidError} inputType="text-input" />
                                        )}
                                    </div>
                                )}

                                {!pickupPlace && !isUserLoggedIn && canManagePersonalData && (
                                    <ContactInformationDeliveryAddressForm />
                                )}

                                {pickupPlace && canManagePersonalData && <ContactInformationDeliveryPickUpForm />}
                            </div>
                        </AnimateCollapseDiv>
                    )}
                </AnimatePresence>
            </div>
        </FormBlockWrapper>
    );
};

const mapSelectedDeliveryAddressToContactInformation = (
    deliveryAddress: DeliveryAddressType,
): Partial<ContactInformation> => ({
    isDeliveryAddressDifferentFromBilling: true,
    deliveryAddressUuid: deliveryAddress.uuid,
    deliveryFirstName: deliveryAddress.firstName,
    deliveryLastName: deliveryAddress.lastName,
    deliveryCompanyName: deliveryAddress.companyName,
    deliveryTelephonePrefix: deliveryAddress.telephonePrefix,
    deliveryTelephonePrefixCountryCode: deliveryAddress.telephonePrefixCountryCode,
    deliveryTelephone: deliveryAddress.telephoneNumber,
    deliveryStreet: deliveryAddress.street,
    deliveryCity: deliveryAddress.city,
    deliveryPostcode: deliveryAddress.postcode,
    deliveryCountry: {
        label: deliveryAddress.country.name,
        value: deliveryAddress.country.code,
    },
});
