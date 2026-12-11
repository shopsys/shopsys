import { SubmitButton } from 'components/Forms/Button/SubmitButton';
import { Form } from 'components/Forms/Form/Form';
import { FIELD_SMALL_BUTTON_HEIGHT_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { TextInputControlled } from 'components/Forms/TextInput/TextInputControlled';
import { FooterContainer } from 'components/Layout/Footer/FooterContainer';
import { FormProvider } from 'react-hook-form';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useNewsletterSubscriptionAgreement } from './newsletterFormMeta';
import { useNewsletterSubscription } from './useNewsletterSubscription';

/**
 * The newsletter as a band on the brand background. The site footer has its own form (FooterNewsletterForm), the band
 * stays for pages that build their own footer, such as the GrapesJS template.
 */
export const NewsletterForm: FC = () => {
    const { t } = useTranslation();
    const { formProviderMethods, formMeta, onSubmit } = useNewsletterSubscription();
    const newsletterSubscriptionAgreement = useNewsletterSubscriptionAgreement();

    return (
        <FooterContainer className="bg-background-brand text-text-inverted">
            <div className="grid grid-cols-1 vl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] items-center gap-4 vl:gap-12">
                <h2 className="max-w-xl text-balance text-text-inverted text-xl leading-tight lg:text-2xl">
                    {t('Sign up for our newsletter and get 15% off your next purchase')}
                </h2>

                <FormProvider {...formProviderMethods}>
                    <Form
                        className="flex w-full flex-col gap-2 lg:gap-3"
                        formName={formMeta.formName}
                        onSubmit={onSubmit}
                    >
                        {/* the field and the button are joined into one control */}
                        <div className="flex items-start">
                            <div className="min-w-0 flex-1 **:[[role=alert]]:text-text-error-inverted">
                                <TextInputControlled
                                    control={formProviderMethods.control}
                                    formName={formMeta.formName}
                                    name={formMeta.fields.email.name}
                                    textInputProps={{
                                        'aria-label': t('To sign up for newsletter, enter', {
                                            ns: 'accessibility',
                                        }),
                                        // the field colors come from the field itself; the class also reaches the label
                                        className: 'rounded-r-none border-white aria-invalid:border-input-border-error',
                                        label: formMeta.fields.email.label,
                                        required: true,
                                        inputSize: 'small',
                                        type: 'email',
                                        autoComplete: 'email',
                                    }}
                                />
                            </div>

                            <SubmitButton
                                size="large"
                                aria-label={t('Subscribe to the newsletter', { ns: 'accessibility' })}
                                className={twJoin(FIELD_SMALL_BUTTON_HEIGHT_CLASS_NAME, 'rounded-l-none')}
                            >
                                {t('Subscribe')}
                            </SubmitButton>
                        </div>

                        <p className="text-sm text-text-inverted">{newsletterSubscriptionAgreement}</p>
                    </Form>
                </FormProvider>
            </div>
        </FooterContainer>
    );
};
