import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { Checkbox } from 'components/Forms/Checkbox/Checkbox';
import { CheckboxControlled } from 'components/Forms/Checkbox/CheckboxControlled';
import { FormBlockWrapper } from 'components/Forms/Form/Form';
import { TextInputControlled } from 'components/Forms/TextInput/TextInputControlled';
import { useContactInformationFormMeta } from 'components/Pages/Order/ContactInformation/contactInformationFormMeta';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { AnimatePresence } from 'framer-motion';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { ChangeEvent, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { ContactInformation } from 'store/slices/createContactInformationSlice';
import { usePersistStore } from 'store/usePersistStore';
import useTranslation from 'utils/i18n/useTranslationWrapper';

/**
 * The optional parts of the order: a note shown on demand and the agreements
 */
export const ContactInformationOptions: FC = ({ className }) => {
    const { t } = useTranslation();
    const updateContactInformation = usePersistStore((store) => store.updateContactInformation);
    const formProviderMethods = useFormContext<ContactInformation>();
    const formMeta = useContactInformationFormMeta();
    const { canManagePersonalData } = useAuthorization();
    const [{ data: settingsData }] = useSettingsQuery();

    const noteFieldName = formMeta.fields.note.name;
    const [isNoteVisible, setIsNoteVisible] = useState(() => !!formProviderMethods.getValues(noteFieldName));

    const toggleNote = (event: ChangeEvent<HTMLInputElement>) => {
        const isChecked = event.currentTarget.checked;
        setIsNoteVisible(isChecked);

        if (!isChecked) {
            formProviderMethods.setValue(noteFieldName, '');
            updateContactInformation({ note: '' });
        }
    };

    return (
        <FormBlockWrapper className={className}>
            {/* the gaps are inside the animated height like in the delivery address, so the note opens smoothly */}
            <div>
                <Checkbox
                    id={`${formMeta.formName}-isNoteVisible`}
                    label={t('Add a note to the order')}
                    name="isNoteVisible"
                    value={isNoteVisible}
                    onChange={toggleNote}
                />

                <AnimatePresence initial={false}>
                    {isNoteVisible && (
                        <AnimateCollapseDiv className="block!" keyName="order-note">
                            <div className="pt-5 pb-5">
                                <TextInputControlled
                                    control={formProviderMethods.control}
                                    formName={formMeta.formName}
                                    name={noteFieldName}
                                    textInputProps={{
                                        label: formMeta.fields.note.label,
                                        type: 'text',
                                        autoComplete: 'note',
                                        onChange: (event) =>
                                            updateContactInformation({ note: event.currentTarget.value }),
                                    }}
                                />
                            </div>
                        </AnimateCollapseDiv>
                    )}
                </AnimatePresence>
            </div>

            {settingsData?.settings?.heurekaEnabled && (
                <CheckboxControlled
                    control={formProviderMethods.control}
                    formName={formMeta.formName}
                    name={formMeta.fields.isWithoutHeurekaAgreement.name}
                    checkboxProps={{
                        label: formMeta.fields.isWithoutHeurekaAgreement.label,
                    }}
                />
            )}

            {canManagePersonalData && (
                <CheckboxControlled
                    control={formProviderMethods.control}
                    formName={formMeta.formName}
                    name={formMeta.fields.newsletterSubscription.name}
                    checkboxProps={{
                        label: formMeta.fields.newsletterSubscription.label,
                    }}
                    onChange={(event) =>
                        updateContactInformation({ newsletterSubscription: event.currentTarget.checked })
                    }
                />
            )}
        </FormBlockWrapper>
    );
};
