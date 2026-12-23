import { CompanyCustomerCheckboxControlled } from 'components/Forms/Checkbox/CompanyCustomerCheckboxControlled';
import { useRegistrationFormMeta } from 'components/Pages/Registration/registrationFormMeta';
import { useFormContext } from 'react-hook-form';
import { RegistrationFormType } from 'types/form';

export const RegistrationCustomer: FC = () => {
    const formProviderMethods = useFormContext<RegistrationFormType>();
    const formMeta = useRegistrationFormMeta();

    return (
        <CompanyCustomerCheckboxControlled
            control={formProviderMethods.control}
            formName={formMeta.formName}
            label={formMeta.fields.customer.label}
            name={formMeta.fields.customer.name}
        />
    );
};
