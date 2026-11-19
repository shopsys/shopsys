import { CheckmarkIcon } from 'components/Basic/Icon/CheckmarkIcon';
import { FIELD_LABEL_CLASS_NAME, FIELD_LABEL_RAISED_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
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
    htmlFor,
    children,
    className,
}) => (
    <div className="relative w-full select-none font-secondary">
        {children}
        {!!label && (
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
                        'peer-placeholder-shown:font-semibold peer-focus:font-normal',
                    ],
                    (inputType === 'checkbox' || inputType === 'radio') && [
                        'group relative flex w-full cursor-pointer items-center gap-2 font-semibold text-sm',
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
                    <span
                        className={twMergeCustom(
                            'flex size-5 min-w-5 border border-input-border-default bg-input-bg-default p-0.75 transition',
                            inputType === 'checkbox' ? 'rounded-checkbox' : 'rounded-full p-1.25',
                            checked ? 'border-input-border-active bg-input-fill' : 'border-2',
                            !disabled && [
                                // the halo keeps the hover readable on a checked indicator, where the fill only darkens a little
                                'choice-hover:ring-4 choice-hover:ring-input-glow-hovered active:scale-90',
                                checked
                                    ? 'choice-hover:border-input-fill-hovered choice-hover:bg-input-fill-hovered'
                                    : 'choice-hover:border-input-fill choice-hover:bg-fill-accent-less group-active:border-input-fill',
                            ],
                            disabled && 'border-input-border-disabled',
                            disabled && checked && 'bg-input-border-disabled',
                        )}
                    >
                        {inputType === 'checkbox' ? (
                            <CheckmarkIcon
                                aria-hidden="true"
                                className={twMergeCustom(
                                    'h-full text-icon-inverted opacity-0 transition',
                                    checked && 'opacity-100',
                                    disabled && 'text-input-text-disabled',
                                )}
                            />
                        ) : (
                            <span
                                className={twMergeCustom(
                                    'h-full w-full rounded-full bg-icon-inverted opacity-0 transition',
                                    checked && 'opacity-100',
                                )}
                            />
                        )}
                    </span>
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
