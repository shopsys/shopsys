import { FormBlockWrapper, FormHeading } from 'components/Forms/Form/Form';
import { RadiobuttonGroup } from 'components/Forms/Radiobutton/RadiobuttonGroup';
import { useRegistrationFormMeta } from 'components/Pages/Registration/registrationFormMeta';
import { useFormContext } from 'react-hook-form';
import { CustomerTypeEnum } from 'types/customer';
import { RegistrationFormType } from 'types/form';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const RegistrationCustomer: FC = () => {
    const { t } = useTranslation();
    const formProviderMethods = useFormContext<RegistrationFormType>();
    const formMeta = useRegistrationFormMeta();

    return (
        <FormBlockWrapper className="vl:flex-row vl:items-center gap-2 vl:gap-8">
            <FormHeading>{formMeta.fields.customer.label}</FormHeading>

            <RadiobuttonGroup
                control={formProviderMethods.control}
                formName={formMeta.formName}
                name={formMeta.fields.customer.name}
                render={(radiobutton, key) => <span key={key}>{radiobutton}</span>}
                radiobuttons={[
                    {
                        label: t('Private person'),
                        value: CustomerTypeEnum.CommonCustomer,
                    },
                    {
                        label: t('Company'),
                        value: CustomerTypeEnum.CompanyCustomer,
                    },
                ]}
            />
        </FormBlockWrapper>
    );
};
