import { SubmitButton } from 'components/Forms/Button/SubmitButton';
import { Form } from 'components/Forms/Form/Form';
import { FIELD_SMALL_BUTTON_HEIGHT_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { TextInputControlled } from 'components/Forms/TextInput/TextInputControlled';
import { useId } from 'react';
import { FormProvider } from 'react-hook-form';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useNewsletterSubscription } from './useNewsletterSubscription';

export const FooterNewsletterForm: FC = () => {
    const { t } = useTranslation();
    const { formProviderMethods, formMeta, onSubmit } = useNewsletterSubscription();

    const formId = useId();

    // the styleguide shows the footer twice, so each form needs its own field id
    const formName = `${formMeta.formName}-${formId}`;

    return (
        <FormProvider {...formProviderMethods}>
            <Form className="flex items-start gap-2 sm:gap-3" formName={formName} onSubmit={onSubmit}>
                <div className="min-w-0 flex-1 **:[[role=alert]]:text-footer-error">
                    <TextInputControlled
                        control={formProviderMethods.control}
                        formName={formName}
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
            </Form>
        </FormProvider>
    );
};
