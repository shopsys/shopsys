import { ChoiceIndicator } from 'components/Forms/Lib/ChoiceIndicator';
import { FIELD_LABEL_CLASS_NAME, FIELD_LABEL_RAISED_CLASS_NAME, FieldSize } from 'components/Forms/Lib/fieldUtils';
import { LabelHTMLAttributes, ReactNode } from 'react';
import { ExtractNativePropsFromDefault } from 'types/ExtractNativePropsFromDefault';
import { twMergeCustom } from 'utils/twMerge';

type NativeProps = ExtractNativePropsFromDefault<LabelHTMLAttributes<HTMLLabelElement>, never, 'htmlFor'>;

type LabelWrapperProps = NativeProps & {
    label: string | ReactNode | ReactNode[] | undefined;
    count?: number;
    isCountAbsolute?: boolean;
    inputType: 'textarea' | 'text-input' | 'checkbox' | 'radio' | 'selectbox';
    required?: boolean;
    checked?: boolean;
    disabled?: boolean;
    // a small field shows its label as the placeholder, the label stays for screen readers
    inputSize?: FieldSize;
};

/**
 * The label of a text field is raised (FIELD_LABEL_RAISED_CLASS_NAME) unless the field is empty and not focused,
 * then it rests in the middle of the field (FIELD_LABEL_RESTING_CLASS_NAME).
 */
const PEER_RESTING_LABEL_CLASS_NAME =
    'peer-placeholder-shown:max-w-[calc(100%-1.5rem)] peer-placeholder-shown:translate-y-2.5 peer-placeholder-shown:scale-100 peer-focus:max-w-[calc((100%-1.5rem)*4/3)] peer-focus:translate-y-0 peer-focus:scale-75';

export const LabelWrapper: FC<LabelWrapperProps> = ({
    label,
    count,
    isCountAbsolute = true,
    inputType,
    required,
    checked,
    disabled,
    inputSize,
    htmlFor,
    children,
    className,
}) => (
    <div className="relative w-full select-none">
        {children}
        {!!label && inputSize === 'small' && (
            <label className="sr-only" htmlFor={htmlFor}>
                {label}
            </label>
        )}
        {!!label && inputSize !== 'small' && (
            <label
                htmlFor={htmlFor}
                // "peer" here is input passed from parent component
                // see https://tailwindcss.com/docs/hover-focus-and-other-states#styling-based-on-sibling-state
                className={twMergeCustom(
                    (inputType === 'text-input' || inputType === 'selectbox' || inputType === 'textarea') && [
                        FIELD_LABEL_CLASS_NAME,
                        'z-2 block peer-hover:text-input-placeholder-hovered peer-focus:text-input-placeholder-active peer-disabled:text-input-placeholder-disabled',
                    ],
                    (inputType === 'text-input' || inputType === 'textarea') && [
                        FIELD_LABEL_RAISED_CLASS_NAME,
                        PEER_RESTING_LABEL_CLASS_NAME,
                    ],
                    (inputType === 'checkbox' || inputType === 'radio') && [
                        'group relative flex w-full cursor-pointer items-center gap-2 text-sm',
                        checked
                            ? 'text-link-default hover:text-link-hovered'
                            : 'text-input-text-default hover:text-input-text-hovered',
                        disabled && 'cursor-no-drop text-input-text-disabled opacity-50 hover:text-input-text-disabled',
                    ],
                    inputType === 'checkbox' && [
                        '[&>a]:text-link-default [&>a]:hover:text-link-hovered [&>a]:focus:text-link-hovered [&>a]:active:text-link-active',
                    ],
                    inputType === 'selectbox' && [
                        'top-1/2 -translate-y-1/2',
                        disabled && 'text-input-placeholder-disabled!',
                    ],
                    // The raised label covers the scrolled text of the textarea.
                    inputType === 'textarea' &&
                        'top-1.5 bg-background-default pr-1 peer-placeholder-shown:translate-y-2 peer-focus-keyboard:bg-focus-background peer-disabled:bg-input-bg-disabled',
                    disabled && 'text-input-text-disabled',
                    className,
                )}
            >
                {(inputType === 'checkbox' || inputType === 'radio') && (
                    <ChoiceIndicator checked={checked} disabled={disabled} inputType={inputType} />
                )}

                <span className="flex w-full min-w-0 justify-between gap-2">
                    <span
                        className={twMergeCustom(
                            'w-full min-w-0',
                            (inputType === 'text-input' || inputType === 'selectbox' || inputType === 'textarea') &&
                                'truncate',
                        )}
                    >
                        {label}
                        {required && (
                            <span aria-hidden="true" className="ml-1 text-input-required-star">
                                *
                            </span>
                        )}
                    </span>

                    {!!count && !checked && (
                        <span className="ml-auto font-normal text-text-less">
                            ({!isCountAbsolute && '+'}
                            {count})
                        </span>
                    )}
                </span>
            </label>
        )}
    </div>
);
