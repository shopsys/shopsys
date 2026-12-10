import { ButtonHTMLAttributes, forwardRef } from 'react';
import { twMergeCustom } from 'utils/twMerge';
import { getButtonClassName } from './buttonUtils';

export type ButtonBaseProps = {
    hasDisabledLook?: boolean;
    size?: 'small' | 'medium' | 'large' | 'xlarge';
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'inverted';
    shouldShowSpinner?: boolean;
};

export type ButtonProps = ButtonBaseProps & ButtonHTMLAttributes<HTMLButtonElement>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            children,
            tid,
            className,
            disabled,
            hasDisabledLook,
            size = 'medium',
            variant = 'primary',
            type = 'button',
            ...props
        },
        ref,
    ) => {
        return (
            <button
                data-tid={tid}
                disabled={disabled}
                ref={ref}
                tabIndex={0}
                type={type}
                className={twMergeCustom(getButtonClassName(variant, size, hasDisabledLook), className)}
                {...props}
            >
                {children}
            </button>
        );
    },
);

Button.displayName = 'Button';
