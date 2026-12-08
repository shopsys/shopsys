import { CompanyCustomerCheckboxControlled } from 'components/Forms/Checkbox/CompanyCustomerCheckboxControlled';
import { useContactInformationFormMeta } from 'components/Pages/Order/ContactInformation/contactInformationFormMeta';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useFormContext } from 'react-hook-form';
import { ContactInformation } from 'store/slices/createContactInformationSlice';
import { usePersistStore } from 'store/usePersistStore';

export const ContactInformationCustomer: FC = () => {
    const formProviderMethods = useFormContext<ContactInformation>();
    const formMeta = useContactInformationFormMeta();
    const updateContactInformation = usePersistStore((store) => store.updateContactInformation);
    const { isCompanyUser } = useAuthorization();

    if (isCompanyUser) {
        return null;
    }

    return (
        <CompanyCustomerCheckboxControlled
            control={formProviderMethods.control}
            disabled={formMeta.fields.customer.disabled}
            formName={formMeta.formName}
            label={formMeta.fields.customer.label}
            name={formMeta.fields.customer.name}
            onChange={(customer) => updateContactInformation({ customer })}
        />
    );
};
