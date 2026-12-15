import { SubmitButton } from 'components/Forms/Button/SubmitButton';
import { Form } from 'components/Forms/Form/Form';
import { FIELD_SMALL_BUTTON_HEIGHT_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { TextInputControlled } from 'components/Forms/TextInput/TextInputControlled';
import { TIDs } from 'cypress/tids';
import { FormProvider, SubmitHandler } from 'react-hook-form';
import { twJoin } from 'tailwind-merge';
import { ApplyCodeFormType } from 'types/form';
import { useApplyCodeToCart } from 'utils/cart/useApplyCodeToCart';
import { blurInput } from 'utils/forms/blurInput';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useApplyCodeForm, useApplyCodeFormMeta } from './applyCodeFormMeta';

type ApplyCodeFormProps = {
    isContentVisible: boolean;
};

export const ApplyCodeForm: FC<ApplyCodeFormProps> = ({ isContentVisible }) => {
    const [formProviderMethods] = useApplyCodeForm();
    const formMeta = useApplyCodeFormMeta();
    const { t } = useTranslation();
    const { applyCodeToCart } = useApplyCodeToCart();

    const onApplyCodeHandler: SubmitHandler<ApplyCodeFormType> = async (applyCodeFormData) => {
        blurInput();
        const updatedCart = await applyCodeToCart(applyCodeFormData.code);

        if (updatedCart) {
            formProviderMethods.reset({ code: '' });
        }
    };

    return (
        // the form fades in with a small slide each time it is shown, like a dropdown
        <div id="apply-code-form" className={isContentVisible ? 'flex! motion-safe:animate-dropdown-in' : 'hidden'}>
            <FormProvider {...formProviderMethods}>
                <Form
                    className="grid w-full grid-cols-1 items-start gap-2 px-3 pt-1 pb-3 sm:grid-cols-[minmax(0,1fr)_auto] [&>div:last-child]:w-full sm:[&>div:last-child]:w-fit"
                    formName={formMeta.formName}
                    onSubmit={formProviderMethods.handleSubmit(onApplyCodeHandler)}
                >
                    <div className="w-full min-w-0">
                        <TextInputControlled
                            control={formProviderMethods.control}
                            formName={formMeta.formName}
                            name={formMeta.fields.code.name}
                            textInputProps={{
                                label: formMeta.fields.code.label,
                                required: true,
                                inputSize: 'small',
                            }}
                        />
                    </div>

                    <SubmitButton
                        aria-label={t('Apply discount coupon or gift voucher code', { ns: 'accessibility' })}
                        className={twJoin(FIELD_SMALL_BUTTON_HEIGHT_CLASS_NAME, 'w-full whitespace-nowrap sm:w-auto')}
                        size="large"
                        tid={TIDs.blocks_promocode_apply_button}
                    >
                        {t('Apply code')}
                    </SubmitButton>
                </Form>
            </FormProvider>
        </div>
    );
};
