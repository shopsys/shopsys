import { LoaderWithOverlay } from 'components/Basic/Loader/LoaderWithOverlay';
import { forwardRef } from 'react';
import { useFormContext } from 'react-hook-form';
import { twMergeCustom } from 'utils/twMerge';
import { Button, ButtonProps } from './Button';

export const SubmitButton: FC<ButtonProps & { wrapperClassName?: string }> = forwardRef(
    ({ children, hasDisabledLook: isDisabledDefault, disabled, shouldShowSpinner, wrapperClassName, ...props }, _) => {
        const formProviderMethods = useFormContext();

        // formProviderMethods may be null probably when it is not used in FormProvider context - see https://github.com/react-hook-form/react-hook-form/discussions/3894
        const isFormSubmitting = formProviderMethods?.formState.isSubmitting || false;
        const isLoading = isFormSubmitting || !!shouldShowSpinner;
        // a loading button keeps its color under the light overlay, the gray disabled look is for a button that cannot be used
        const hasDisabledLook = !isLoading && isDisabledDefault;
        const isDisabled = disabled || isFormSubmitting;

        return (
            <div className={twMergeCustom('relative w-fit', wrapperClassName)}>
                {isLoading && <LoaderWithOverlay className="size-5" overlayClassName="rounded-button" />}

                <Button
                    {...props}
                    aria-busy={isLoading || undefined}
                    disabled={isDisabled}
                    hasDisabledLook={hasDisabledLook}
                    type="submit"
                >
                    {children}
                </Button>
            </div>
        );
    },
);

SubmitButton.displayName = 'SubmitButton';
