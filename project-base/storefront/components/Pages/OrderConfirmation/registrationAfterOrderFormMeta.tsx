import { PrivacyPolicyAgreement } from 'components/Forms/Checkbox/PrivacyPolicyAgreement';
import {
    validatePassword,
    validatePasswordConfirm,
    validateRegistrationAgreement,
} from 'components/Forms/validationRules';
import { UseFormReturn } from 'react-hook-form';
import { RegistrationAfterOrderFormType } from 'types/form';
import { FormMeta } from 'types/formMeta';
import { createFields } from 'utils/forms/createFields';
import { useFormWrapper } from 'utils/forms/useFormWrapper';
import { yupResolver } from 'utils/forms/yupResolver';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import * as Yup from 'yup';

export const useRegistrationAfterOrderForm = (): [
    UseFormReturn<RegistrationAfterOrderFormType>,
    RegistrationAfterOrderFormType,
] => {
    const { t } = useTranslation();
    const resolver = yupResolver<RegistrationAfterOrderFormType>(
        Yup.object().shape<Record<keyof RegistrationAfterOrderFormType, any>>({
            password: validatePassword(t),
            passwordConfirm: validatePasswordConfirm(t),
            privacyPolicy: validateRegistrationAgreement(t),
        }),
    );
    const defaultValues = { password: '', passwordConfirm: '', privacyPolicy: false };

    return [useFormWrapper(resolver, defaultValues), defaultValues];
};

export const useRegistrationAfterOrderFormMeta = (): FormMeta<RegistrationAfterOrderFormType> => {
    const { t } = useTranslation();

    return {
        formName: 'registration-after-order-form',
        messages: {},
        fields: createFields<RegistrationAfterOrderFormType>({
            password: t('Password'),
            passwordConfirm: t('Password again'),
            privacyPolicy: <PrivacyPolicyAgreement includeTerms />,
        }),
    };
};
