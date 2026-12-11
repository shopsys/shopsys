import { fireEvent, render, screen } from '@testing-library/react';
import { CompanyCustomerCheckboxControlled } from 'components/Forms/Checkbox/CompanyCustomerCheckboxControlled';
import { useForm, useWatch } from 'react-hook-form';
import { CustomerTypeEnum } from 'types/customer';
import { describe, expect, test, vi } from 'vitest';

type CustomerFormType = { customer: CustomerTypeEnum };

type CustomerFormProps = {
    defaultCustomer: CustomerTypeEnum;
    onChange?: (customer: CustomerTypeEnum) => void;
};

const CustomerForm: FC<CustomerFormProps> = ({ defaultCustomer, onChange }) => {
    const { control } = useForm<CustomerFormType>({ defaultValues: { customer: defaultCustomer } });
    const customer = useWatch({ control, name: 'customer' });

    return (
        <>
            <CompanyCustomerCheckboxControlled
                control={control}
                formName="customer-form"
                label="I am buying for a company"
                name="customer"
                onChange={onChange}
            />
            <output>{customer}</output>
        </>
    );
};

const getCheckbox = () => screen.getByRole('checkbox', { name: 'I am buying for a company' });

describe('CompanyCustomerCheckboxControlled', () => {
    test('is checked only for the company customer', () => {
        const { unmount } = render(<CustomerForm defaultCustomer={CustomerTypeEnum.CommonCustomer} />);

        expect(getCheckbox()).not.toBeChecked();
        expect(getCheckbox()).toHaveAttribute('id', 'customer-form-customer');

        unmount();
        render(<CustomerForm defaultCustomer={CustomerTypeEnum.CompanyCustomer} />);

        expect(getCheckbox()).toBeChecked();
    });

    test('switches the customer type between the common and the company customer', () => {
        const onChange = vi.fn();
        render(<CustomerForm defaultCustomer={CustomerTypeEnum.CommonCustomer} onChange={onChange} />);

        fireEvent.click(getCheckbox());

        expect(getCheckbox()).toBeChecked();
        expect(screen.getByRole('status')).toHaveTextContent(CustomerTypeEnum.CompanyCustomer);
        expect(onChange).toHaveBeenLastCalledWith(CustomerTypeEnum.CompanyCustomer);

        fireEvent.click(getCheckbox());

        expect(getCheckbox()).not.toBeChecked();
        expect(screen.getByRole('status')).toHaveTextContent(CustomerTypeEnum.CommonCustomer);
        expect(onChange).toHaveBeenLastCalledWith(CustomerTypeEnum.CommonCustomer);
    });
});
