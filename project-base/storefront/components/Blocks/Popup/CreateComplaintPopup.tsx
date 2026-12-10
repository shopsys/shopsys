import { AddressList } from 'components/Blocks/AddressList/AddressList';
import { AdditionalServiceSummaryList } from 'components/Blocks/Product/AdditionalServices/AdditionalServiceSummaryList';
import { Button } from 'components/Forms/Button/Button';
import { SubmitButton } from 'components/Forms/Button/SubmitButton';
import { DropzoneControlled } from 'components/Forms/Dropzone/DropzoneControlled';
import { Form, FormBlockWrapper, FormContentWrapper, FormHeading } from 'components/Forms/Form/Form';
import { FormColumn } from 'components/Forms/Lib/FormColumn';
import { FormLine } from 'components/Forms/Lib/FormLine';
import { FormLineError } from 'components/Forms/Lib/FormLineError';
import { FIELD_BOX_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { PhoneNumberInputControlled } from 'components/Forms/PhonePrefixSelect/PhoneNumberInputControlled';
import { CountrySelectControlled } from 'components/Forms/Select/CountrySelectControlled';
import { Select } from 'components/Forms/Select/Select';
import { TextareaControlled } from 'components/Forms/Textarea/TextareaControlled';
import { TextInputControlled } from 'components/Forms/TextInput/TextInputControlled';
import { VALIDATION_CONSTANTS } from 'components/Forms/validationConstants';
import { Popup } from 'components/Layout/Popup/Popup';
import { PopupActions } from 'components/Layout/Popup/PopupActions';
import { useComplaintForm, useComplaintFormMeta } from 'components/Pages/Customer/Complaints/complaintFormMeta';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useCurrentCustomerData } from 'connectors/customer/CurrentCustomer';
import { TIDs } from 'cypress/tids';
import { TypeComplaintOrderedItemFragment } from 'graphql/requests/complaints/fragments/ComplaintOrderedItemFragment.generated';
import { useCreateComplaint } from 'graphql/requests/complaints/mutations/CreateComplaintMutation.generated';
import { TypeOrderDetailItemFragment } from 'graphql/requests/orders/fragments/OrderDetailItemFragment.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { Controller, FormProvider, SubmitHandler, useWatch } from 'react-hook-form';
import { useSessionStore } from 'store/useSessionStore';
import { DeliveryAddressType } from 'types/customer';
import { ComplaintFormType } from 'types/form';
import { isResolutionMoneyReturn } from 'utils/complaints/isResolutionMoneyReturn';
import { useComplaintResolutionsAsSelectOptions } from 'utils/complaints/useComplaintResolutionsAsSelectOptions';
import { useErrorHandler } from 'utils/errors/useErrorHandler';
import { formatBytes } from 'utils/formaters/formatBytes';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import { blurInput } from 'utils/forms/blurInput';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapOrderItemAdditionalServiceSummaryLines } from 'utils/mappers/additionalServices';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { showSuccessMessage } from 'utils/toasts/showSuccessMessage';

export type CreateComplaintPopupOrderItem = TypeOrderDetailItemFragment | TypeComplaintOrderedItemFragment;

type CreateComplaintPopupProps = {
    orderUuid?: string;
    orderItem?: CreateComplaintPopupOrderItem;
};

export const CreateComplaintPopup: FC<CreateComplaintPopupProps> = ({ orderUuid = null, orderItem = null }) => {
    const router = useRouter();
    const { t } = useTranslation();
    const closePortalContent = useSessionStore((s) => s.closePortalContent);
    const { url } = useDomainConfig();
    const [customerComplaintsUrl] = getInternationalizedStaticUrls(['/customer/complaints'], url);
    const [, createComplaint] = useCreateComplaint();
    const user = useCurrentCustomerData();

    const defaultDeliveryAddressChecked = user?.defaultDeliveryAddress?.uuid || user?.deliveryAddresses[0]?.uuid || '';
    const isCreationWithoutOrder = orderUuid === null;
    const [formProviderMethods] = useComplaintForm(
        defaultDeliveryAddressChecked,
        user?.email || '',
        isCreationWithoutOrder,
        orderItem?.remainingComplaintQuantity,
    );
    const isSubmitting = formProviderMethods.formState.isSubmitting;
    const { setValue } = formProviderMethods;
    const formMeta = useComplaintFormMeta();
    const preferredResolutionErrorId = `${formMeta.formName}-${formMeta.fields.preferredResolution.name}-error`;
    const formatPrice = useFormatPrice();
    const additionalServiceLines = mapOrderItemAdditionalServiceSummaryLines(
        orderItem?.relatedItems ?? [],
        formatPrice,
        { includeItemDetails: true },
    );
    const handleError = useErrorHandler({
        form: formProviderMethods,
        gtmOrigin: GtmMessageOriginType.other,
        customMessage: t('There was an error while creating your complaint'),
    });
    const complaintResolutionsAsOptions = useComplaintResolutionsAsSelectOptions();
    const [showNewAddressForm, setShowNewAddressForm] = useState(false);

    const [deliveryAddressUuid, preferredResolution] = useWatch({
        name: [formMeta.fields.deliveryAddressUuid.name, formMeta.fields.preferredResolution.name],
        control: formProviderMethods.control,
    });

    const isNewDeliveryAddressSelected = deliveryAddressUuid === '';
    const isMoneyBackResolutionSelected = isResolutionMoneyReturn(preferredResolution);

    const handleChangeDeliveryAddressForComplaint = (deliveryAddress: DeliveryAddressType) => {
        setValue(formMeta.fields.deliveryAddressUuid.name, deliveryAddress.uuid);
        setShowNewAddressForm(false);
    };

    const handleShowNewAddressForm = () => {
        setValue(formMeta.fields.deliveryAddressUuid.name, '');
        setShowNewAddressForm(true);
    };

    if (deliveryAddressUuid === '' && !showNewAddressForm) {
        setShowNewAddressForm(true);
    }

    const createComplaintHandler: SubmitHandler<ComplaintFormType> = async (complaintFormData) => {
        blurInput();

        const items = [
            {
                orderItemUuid: orderItem?.uuid ?? null,
                quantity: Number(complaintFormData.quantity),
                description: complaintFormData.description,
                files: complaintFormData.files.filter((image) => image instanceof File),
                manualComplaintItemName: complaintFormData.manualComplaintItemName,
                manualComplaintItemCatnum: complaintFormData.manualComplaintItemCatnum,
            },
        ];

        const selectedDeliveryAddress = user?.deliveryAddresses?.find(
            (address) => address.uuid === complaintFormData.deliveryAddressUuid,
        );

        const deliveryAddress =
            selectedDeliveryAddress && !isNewDeliveryAddressSelected
                ? {
                      uuid: null,
                      firstName: selectedDeliveryAddress.firstName,
                      lastName: selectedDeliveryAddress.lastName,
                      companyName: selectedDeliveryAddress.companyName,
                      street: selectedDeliveryAddress.street,
                      city: selectedDeliveryAddress.city,
                      postcode: selectedDeliveryAddress.postcode,
                      telephone: selectedDeliveryAddress.telephoneNumber
                          ? {
                                prefix: selectedDeliveryAddress.telephonePrefix,
                                countryCode: selectedDeliveryAddress.telephonePrefixCountryCode || '',
                                number: selectedDeliveryAddress.telephoneNumber,
                            }
                          : null,
                      country: selectedDeliveryAddress.country.code,
                  }
                : {
                      uuid: null,
                      firstName: complaintFormData.firstName,
                      lastName: complaintFormData.lastName,
                      companyName: complaintFormData.companyName,
                      street: complaintFormData.street,
                      city: complaintFormData.city,
                      postcode: complaintFormData.postcode,
                      telephone: complaintFormData.telephone
                          ? {
                                prefix: complaintFormData.telephonePrefix,
                                countryCode: complaintFormData.telephonePrefixCountryCode || '',
                                number: complaintFormData.telephone,
                            }
                          : null,
                      country: complaintFormData.country.value,
                  };

        const createComplaintResult = await createComplaint({
            input: {
                orderUuid,
                items,
                deliveryAddress,
                email: complaintFormData.email,
                manualDocumentNumber: complaintFormData.manualDocumentNumber,
                preferredResolution: complaintFormData.preferredResolution.value,
                bankAccountNumber: complaintFormData.bankAccountNumber ?? null,
            },
        });

        if (createComplaintResult.error !== undefined) {
            handleError(createComplaintResult.error);

            return;
        }

        router.replace(customerComplaintsUrl);

        showSuccessMessage(t('Complaint has been created'));
    };

    return (
        <Popup size="small" contentClassName="-mx-1 overflow-y-auto px-1" title={t('Create complaint')}>
            <FormProvider {...formProviderMethods}>
                <Form formName={formMeta.formName} onSubmit={formProviderMethods.handleSubmit(createComplaintHandler)}>
                    <FormContentWrapper>
                        <FormBlockWrapper>
                            {isCreationWithoutOrder && (
                                <TextInputControlled
                                    control={formProviderMethods.control}
                                    formName={formMeta.formName}
                                    name={formMeta.fields.manualDocumentNumber.name}
                                    textInputProps={{
                                        label: formMeta.fields.manualDocumentNumber.label,
                                        required: true,
                                        type: 'text',
                                        disabled: isSubmitting,
                                    }}
                                />
                            )}

                            <p className="h5">{orderItem?.name ?? t('Complaint item')}</p>

                            <AdditionalServiceSummaryList services={additionalServiceLines} />

                            {isCreationWithoutOrder && (
                                <TextInputControlled
                                    control={formProviderMethods.control}
                                    formName={formMeta.formName}
                                    name={formMeta.fields.manualComplaintItemName.name}
                                    textInputProps={{
                                        label: formMeta.fields.manualComplaintItemName.label,
                                        required: true,
                                        type: 'text',
                                        disabled: isSubmitting,
                                    }}
                                />
                            )}

                            {isCreationWithoutOrder && (
                                <TextInputControlled
                                    control={formProviderMethods.control}
                                    formName={formMeta.formName}
                                    name={formMeta.fields.manualComplaintItemCatnum.name}
                                    textInputProps={{
                                        label: formMeta.fields.manualComplaintItemCatnum.label,
                                        required: false,
                                        type: 'text',
                                        disabled: isSubmitting,
                                    }}
                                />
                            )}

                            <TextInputControlled
                                control={formProviderMethods.control}
                                formName={formMeta.formName}
                                name={formMeta.fields.quantity.name}
                                textInputProps={{
                                    label: formMeta.fields.quantity.label,
                                    required: true,
                                    type: 'number',
                                    autoComplete: 'quantity',
                                    disabled: isSubmitting,
                                }}
                            />

                            <TextareaControlled
                                control={formProviderMethods.control}
                                formName={formMeta.formName}
                                name={formMeta.fields.description.name}
                                textareaProps={{
                                    label: formMeta.fields.description.label,
                                    rows: 3,
                                    required: true,
                                    disabled: isSubmitting,
                                }}
                            />
                        </FormBlockWrapper>

                        <FormBlockWrapper>
                            <FormHeading className="h5">{t('Attachments')}</FormHeading>

                            <DropzoneControlled
                                required
                                showPreviews
                                control={formProviderMethods.control}
                                disabled={isSubmitting}
                                formName={formMeta.formName}
                                label={t('Drag & drop some files here, or click to select files')}
                                name={formMeta.fields.files.name}
                                render={(dropzone) => <FormLine>{dropzone}</FormLine>}
                                legend={t(
                                    'Please attach JPG or PNG images of the claimed goods with a maximum file size of {{ max }}. Maximum total file size is {{ maxTotal }}. Maximum files count is {{ maxFilesCount }}.',
                                    {
                                        max: formatBytes(VALIDATION_CONSTANTS.fileMaxSize),
                                        maxTotal: formatBytes(VALIDATION_CONSTANTS.totalFilesMaxSize),
                                        maxFilesCount: VALIDATION_CONSTANTS.maxFilesCount,
                                    },
                                )}
                            />
                        </FormBlockWrapper>

                        <FormBlockWrapper>
                            <FormHeading className="h5">{t('Email')}</FormHeading>

                            <TextInputControlled
                                control={formProviderMethods.control}
                                formName={formMeta.formName}
                                name={formMeta.fields.email.name}
                                textInputProps={{
                                    label: formMeta.fields.email.label,
                                    required: true,
                                    type: 'email',
                                    autoComplete: 'email',
                                }}
                            />
                        </FormBlockWrapper>

                        <FormBlockWrapper>
                            <FormHeading className="h5">{t('Resolution')}</FormHeading>

                            <Controller
                                name={formMeta.fields.preferredResolution.name}
                                render={({ fieldState: { error }, field }) => (
                                    <FormLine>
                                        <Select
                                            isRequired
                                            ariaDescribedBy={error ? preferredResolutionErrorId : undefined}
                                            ariaInvalid={!!error}
                                            ariaLabel={t('Select resolution', { ns: 'accessibility' })}
                                            isDisabled={isSubmitting}
                                            label={formMeta.fields.preferredResolution.label}
                                            options={complaintResolutionsAsOptions}
                                            tid={`${formMeta.formName}-${formMeta.fields.preferredResolution.name}`}
                                            activeOption={complaintResolutionsAsOptions.find(
                                                (option) => option.value === field.value.value,
                                            )}
                                            onSelectOption={field.onChange}
                                        />
                                        <FormLineError
                                            error={error}
                                            id={preferredResolutionErrorId}
                                            inputType="select"
                                        />
                                    </FormLine>
                                )}
                            />

                            {isMoneyBackResolutionSelected && (
                                <TextInputControlled
                                    control={formProviderMethods.control}
                                    formName={formMeta.formName}
                                    name={formMeta.fields.bankAccountNumber.name}
                                    textInputProps={{
                                        label: formMeta.fields.bankAccountNumber.label,
                                        required: true,
                                        type: 'email',
                                        autoComplete: 'email',
                                    }}
                                />
                            )}
                        </FormBlockWrapper>

                        <FormBlockWrapper>
                            <FormHeading className="h5">{t('Delivery address')}</FormHeading>

                            {user && user.deliveryAddresses.length > 0 && !showNewAddressForm && (
                                <>
                                    <AddressList
                                        className={FIELD_BOX_CLASS_NAME}
                                        defaultDeliveryAddress={user.defaultDeliveryAddress}
                                        deliveryAddresses={user.deliveryAddresses}
                                        selectedAddressUuid={deliveryAddressUuid ?? undefined}
                                        onSelectAddress={handleChangeDeliveryAddressForComplaint}
                                    />

                                    <Button
                                        className="self-start"
                                        size="small"
                                        variant="outline"
                                        onClick={handleShowNewAddressForm}
                                    >
                                        {t('Add different delivery address')}
                                    </Button>
                                </>
                            )}

                            {(showNewAddressForm || !user || user.deliveryAddresses.length === 0) && (
                                <>
                                    {user && user.deliveryAddresses.length > 0 && (
                                        <Button
                                            className="self-start"
                                            size="small"
                                            variant="outline"
                                            onClick={() => {
                                                setShowNewAddressForm(false);
                                                setValue(
                                                    formMeta.fields.deliveryAddressUuid.name,
                                                    user.defaultDeliveryAddress?.uuid ||
                                                        user.deliveryAddresses[0]?.uuid ||
                                                        '',
                                                );
                                            }}
                                        >
                                            {t('Select from existing addresses')}
                                        </Button>
                                    )}

                                    <FormColumn>
                                        <TextInputControlled
                                            control={formProviderMethods.control}
                                            formName={formMeta.formName}
                                            name={formMeta.fields.firstName.name}
                                            width="half"
                                            textInputProps={{
                                                label: formMeta.fields.firstName.label,
                                                required: true,
                                                type: 'text',
                                                autoComplete: 'given-name',
                                                disabled: isSubmitting,
                                            }}
                                        />

                                        <TextInputControlled
                                            control={formProviderMethods.control}
                                            formName={formMeta.formName}
                                            name={formMeta.fields.lastName.name}
                                            width="half"
                                            textInputProps={{
                                                label: formMeta.fields.lastName.label,
                                                required: true,
                                                type: 'text',
                                                autoComplete: 'family-name',
                                                disabled: isSubmitting,
                                            }}
                                        />
                                    </FormColumn>

                                    <PhoneNumberInputControlled
                                        formName={formMeta.formName}
                                        formProviderMethods={formProviderMethods}
                                        isDisabled={isSubmitting}
                                        prefixCountryCodeName={formMeta.fields.telephonePrefixCountryCode.name}
                                        prefixName={formMeta.fields.telephonePrefix.name}
                                        telephoneLabel={formMeta.fields.telephone.label}
                                        telephoneName={formMeta.fields.telephone.name}
                                    />

                                    <TextInputControlled
                                        control={formProviderMethods.control}
                                        formName={formMeta.formName}
                                        name={formMeta.fields.companyName.name}
                                        textInputProps={{
                                            label: formMeta.fields.companyName.label,
                                            type: 'text',
                                            autoComplete: 'organization',
                                            disabled: isSubmitting,
                                        }}
                                    />

                                    <TextInputControlled
                                        control={formProviderMethods.control}
                                        formName={formMeta.formName}
                                        name={formMeta.fields.street.name}
                                        textInputProps={{
                                            label: formMeta.fields.street.label,
                                            required: true,
                                            type: 'text',
                                            autoComplete: 'street-address',
                                            disabled: isSubmitting,
                                        }}
                                    />

                                    <FormColumn>
                                        <TextInputControlled
                                            control={formProviderMethods.control}
                                            formName={formMeta.formName}
                                            name={formMeta.fields.city.name}
                                            width="wide"
                                            textInputProps={{
                                                label: formMeta.fields.city.label,
                                                required: true,
                                                type: 'text',
                                                autoComplete: 'address-level2',
                                                disabled: isSubmitting,
                                            }}
                                        />

                                        <TextInputControlled
                                            control={formProviderMethods.control}
                                            formName={formMeta.formName}
                                            name={formMeta.fields.postcode.name}
                                            width="narrow"
                                            textInputProps={{
                                                label: formMeta.fields.postcode.label,
                                                required: true,
                                                type: 'text',
                                                autoComplete: 'postal-code',
                                                disabled: isSubmitting,
                                                inputMode: 'numeric',
                                            }}
                                        />
                                    </FormColumn>

                                    <CountrySelectControlled
                                        formName={formMeta.formName}
                                        formProviderMethods={formProviderMethods}
                                        isDisabled={isSubmitting}
                                        label={formMeta.fields.country.label}
                                        name={formMeta.fields.country.name}
                                    />
                                </>
                            )}
                        </FormBlockWrapper>

                        <PopupActions>
                            <Button className="w-full sm:w-auto" variant="outline" onClick={closePortalContent}>
                                {t('Cancel')}
                            </Button>

                            <SubmitButton
                                className="w-full sm:w-auto"
                                wrapperClassName="w-full sm:w-fit"
                                data-tid={TIDs.complaint_create_submit_button}
                            >
                                {t('Send complaint')}
                            </SubmitButton>
                        </PopupActions>
                    </FormContentWrapper>
                </Form>
            </FormProvider>
        </Popup>
    );
};
