import { SubmitButton } from 'components/Forms/Button/SubmitButton';
import { Form } from 'components/Forms/Form/Form';
import { FIELD_SMALL_BUTTON_HEIGHT_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { TextInputControlled } from 'components/Forms/TextInput/TextInputControlled';
import { FormProvider } from 'react-hook-form';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { FooterNewsletterAgreement } from './FooterNewsletterText';
import { useNewsletterSubscription } from './useNewsletterSubscription';

export const FooterNewsletterForm: FC = ({ className }) => {
    const { t } = useTranslation();
    const { formProviderMethods, formMeta, onSubmit } = useNewsletterSubscription();

    return (
        <FormProvider {...formProviderMethods}>
            <Form
                className={twMergeCustom('flex w-full flex-col gap-2.5', className)}
                formName={formMeta.formName}
                onSubmit={onSubmit}
            >
                <div className="flex items-start gap-2 sm:gap-3">
                    <div className="**:[[role=alert]]:text-footer-error min-w-0 flex-1">
                        <TextInputControlled
                            control={formProviderMethods.control}
                            formName={formMeta.formName}
                            name={formMeta.fields.email.name}
                            textInputProps={{
                                label: formMeta.fields.email.label,
                                required: true,
                                inputSize: 'small',
                                type: 'email',
                                autoComplete: 'email',
                            }}
                        />
                    </div>

                    <SubmitButton
                        aria-label={t('Subscribe to the newsletter', { ns: 'accessibility' })}
                        className={FIELD_SMALL_BUTTON_HEIGHT_CLASS_NAME}
                        size="large"
                    >
                        {t('Subscribe')}
                    </SubmitButton>
                </div>

                <FooterNewsletterAgreement />
            </Form>
        </FormProvider>
    );
};
