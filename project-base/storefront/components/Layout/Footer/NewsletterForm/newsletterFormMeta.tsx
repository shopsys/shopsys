import { validateEmail } from 'components/Forms/validationRules';
import { UseFormReturn } from 'react-hook-form';
import { NewsletterFormType } from 'types/form';
import { FormMeta } from 'types/formMeta';
import { createFields } from 'utils/forms/createFields';
import { useFormWrapper } from 'utils/forms/useFormWrapper';
import { yupResolver } from 'utils/forms/yupResolver';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import * as Yup from 'yup';

export const useNewsletterForm = (): [UseFormReturn<NewsletterFormType>, NewsletterFormType] => {
    const { t } = useTranslation();
    const resolver = yupResolver<NewsletterFormType>(
        Yup.object().shape<Record<keyof NewsletterFormType, any>>({
            email: validateEmail(t),
        }),
    );
    const defaultValues = { email: '' };

    return [useFormWrapper(resolver, defaultValues), defaultValues];
};

export const useNewsletterFormMeta = (): FormMeta<NewsletterFormType, { error: string; success: string }> => {
    const { t } = useTranslation();

    return {
        formName: 'newsletter-form',
        messages: {
            error: t('Could not subscribe to newsletter'),
            success: t('You have successfully subscribed to our newsletter'),
        },
        fields: createFields<NewsletterFormType>({
            email: t('Your email'),
        }),
    };
};
