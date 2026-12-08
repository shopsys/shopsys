import { Checkbox, CheckboxProps } from 'components/Forms/Checkbox/Checkbox';
import { ChoiceFormLine } from 'components/Forms/Lib/ChoiceFormLine';
import { ChangeEventHandler } from 'react';
import { Control, FieldPath, FieldValues, useController } from 'react-hook-form';
import { CustomerTypeEnum } from 'types/customer';

type CompanyCustomerCheckboxControlledProps<TFieldValues extends FieldValues, TTransformedValues> = {
    name: FieldPath<TFieldValues>;
    control: Control<TFieldValues, any, TTransformedValues>;
    formName: string;
    label: CheckboxProps['label'];
    disabled?: boolean;
    onChange?: (customer: CustomerTypeEnum) => void;
};

/**
 * The customer type field keeps its `CustomerTypeEnum` value and the checkbox only switches it between the common
 * and the company customer, so the validation, the order input and the stored contact information read it unchanged
 */
export const CompanyCustomerCheckboxControlled = <TFieldValues extends FieldValues, TTransformedValues = TFieldValues>({
    name,
    control,
    formName,
    label,
    disabled,
    onChange,
}: CompanyCustomerCheckboxControlledProps<TFieldValues, TTransformedValues>) => {
    const { field } = useController({ name, control });

    const changeCustomerType: ChangeEventHandler<HTMLInputElement> = (event) => {
        const customer = event.currentTarget.checked
            ? CustomerTypeEnum.CompanyCustomer
            : CustomerTypeEnum.CommonCustomer;

        field.onChange(customer);
        onChange?.(customer);
    };

    return (
        <ChoiceFormLine>
            <Checkbox
                {...field}
                disabled={disabled}
                id={`${formName}-${name}`}
                label={label}
                value={field.value === CustomerTypeEnum.CompanyCustomer}
                onChange={changeCustomerType}
            />
        </ChoiceFormLine>
    );
};
