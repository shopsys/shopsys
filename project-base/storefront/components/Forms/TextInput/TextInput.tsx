import {
    FIELD_HEIGHT_CLASS_NAME,
    FIELD_SMALL_HEIGHT_CLASS_NAME,
    FIELD_VALUE_PADDING_CLASS_NAME,
    FieldSize,
    getFieldStateClassName,
} from 'components/Forms/Lib/fieldUtils';
import { LabelWrapper } from 'components/Forms/Lib/LabelWrapper';
import { forwardRef, InputHTMLAttributes, ReactNode } from 'react';
import { ExtractNativePropsFromDefault } from 'types/ExtractNativePropsFromDefault';
import { twMergeCustom } from 'utils/twMerge';

type NativeProps = ExtractNativePropsFromDefault<
    InputHTMLAttributes<HTMLInputElement>,
    'id',
    | 'name'
    | 'disabled'
    | 'required'
    | 'onBlur'
    | 'onKeyDown'
    | 'className'
    | 'type'
    | 'children'
    | 'autoComplete'
    | 'onChange'
    | 'inputMode'
    | 'aria-describedby'
    | 'aria-invalid'
    | 'aria-label'
    | 'aria-labelledby'
    | 'aria-hidden'
>;

export type TextInputProps = NativeProps & {
    value: any;
    label?: ReactNode;
    hasError?: boolean;
    hasWarning?: boolean;
    inputSize?: FieldSize;
    // an icon button inside the field at its right end, like the password visibility toggle
    hasTrailingIconButton?: boolean;
};

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
    (
        {
            label,
            hasError,
            hasWarning,
            inputSize = 'default',
            hasTrailingIconButton,
            name,
            id,
            disabled,
            required,
            onBlur,
            onChange,
            onKeyDown,
            className,
            value,
            type,
            children,
            autoComplete,
            inputMode,
            'aria-describedby': ariaDescribedby,
            'aria-invalid': ariaInvalid,
            'aria-label': ariaLabel,
            'aria-labelledby': ariaLabelledby,
            'aria-hidden': ariaHidden,
        },
        textInputForwarderRef,
    ) => {
        const isSmall = inputSize === 'small';

        return (
            <LabelWrapper
                className={className}
                htmlFor={id}
                inputType="text-input"
                inputSize={inputSize}
                label={label}
                required={required}
            >
                <input
                    aria-describedby={ariaDescribedby}
                    aria-hidden={ariaHidden}
                    aria-invalid={ariaInvalid}
                    aria-label={ariaLabel}
                    aria-labelledby={ariaLabelledby}
                    autoComplete={autoComplete}
                    disabled={disabled}
                    id={id}
                    inputMode={inputMode}
                    name={name}
                    placeholder={typeof label === 'string' ? label : ' '}
                    ref={textInputForwarderRef}
                    required={required}
                    spellCheck={false}
                    type={type}
                    value={value}
                    className={twMergeCustom(
                        // class "peer" is used for styling in LabelWrapper
                        'peer w-full rounded-input px-3 [-moz-appearance:textfield] [-webkit-appearance:none] focus:outline-hidden disabled:pointer-events-none disabled:cursor-no-drop',
                        // the floating label stands for the placeholder, a small field shows the placeholder instead
                        isSmall
                            ? 'placeholder:text-input-placeholder-default disabled:placeholder:text-input-placeholder-disabled'
                            : 'placeholder:text-transparent',
                        getFieldStateClassName({ hasError, hasWarning }),
                        '[&:-internal-autofill-selected]:bg-input-bg-default! [&:-internal-autofill-selected]:shadow-inner! [&:-webkit-autofill]:bg-input-bg-default! [&:-webkit-autofill]:shadow-inner!',
                        '[&:-webkit-autofill]:hover:bg-input-bg-hovered! [&:-webkit-autofill]:hover:shadow-inner!',
                        '[&:-webkit-autofill]:focus:bg-input-bg-default! [&:-webkit-autofill]:focus:shadow-inner!',
                        isSmall
                            ? FIELD_SMALL_HEIGHT_CLASS_NAME
                            : [FIELD_HEIGHT_CLASS_NAME, FIELD_VALUE_PADDING_CLASS_NAME],
                        // the value stops before the icons at the right end of the field: the error icon of FormLineError,
                        // and an icon button with the error icon left of it
                        hasError && 'pr-10',
                        hasTrailingIconButton && (hasError ? 'pr-18' : 'pr-12'),
                        type === 'password' && 'text-input-text-default',
                        className,
                    )}
                    onBlur={onBlur}
                    onChange={onChange}
                    onKeyDown={onKeyDown}
                />
                {children}
            </LabelWrapper>
        );
    },
);

TextInput.displayName = 'TextInput';
