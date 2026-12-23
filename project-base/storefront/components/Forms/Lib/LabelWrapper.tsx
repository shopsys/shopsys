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
}) => {
    // a field label sits in the field, a floating one rests in the empty field and rises above its value
    const isFieldLabel = inputType === 'text-input' || inputType === 'selectbox' || inputType === 'textarea';
    const isFloatingLabel = inputType === 'text-input' || inputType === 'textarea';
    const isChoiceLabel = inputType === 'checkbox' || inputType === 'radio';

    return (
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
                        isFieldLabel && [
                            FIELD_LABEL_CLASS_NAME,
                            'peer-hover:text-input-placeholder-hovered peer-focus:text-input-placeholder-active peer-disabled:text-input-placeholder-disabled z-2 block',
                        ],
                        isFloatingLabel && [FIELD_LABEL_RAISED_CLASS_NAME, PEER_RESTING_LABEL_CLASS_NAME],
                        isChoiceLabel && [
                            'group relative flex w-full cursor-pointer items-center gap-2 text-sm',
                            // a checked choice has the accent label; the ring of the indicator answers hover, so the label keeps its color
                            checked ? 'text-text-accent' : 'text-input-text-default',
                            disabled && 'text-input-text-disabled cursor-no-drop opacity-50',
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
                            'bg-background-default peer-focus-keyboard:bg-focus-background peer-disabled:bg-input-bg-disabled top-1.5 pr-1 peer-placeholder-shown:translate-y-2',
                        disabled && 'text-input-text-disabled',
                        className,
                    )}
                >
                    {isChoiceLabel && <ChoiceIndicator checked={checked} disabled={disabled} inputType={inputType} />}

                    <span className="flex w-full min-w-0 justify-between gap-2">
                        <span className={twMergeCustom('w-full min-w-0', isFieldLabel && 'truncate')}>
                            {label}
                            {required && (
                                <span aria-hidden="true" className="text-input-required-star ml-1">
                                    *
                                </span>
                            )}
                        </span>

                        {!!count && !checked && (
                            <span className="text-text-less ml-auto font-normal">
                                ({!isCountAbsolute && '+'}
                                {count})
                            </span>
                        )}
                    </span>
                </label>
            )}
        </div>
    );
};
