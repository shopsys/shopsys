import { HoneyPotInput } from 'components/Forms/HoneyPot/HoneyPotInput';
import { FormHTMLAttributes, KeyboardEvent, SubmitEvent } from 'react';
import { useFormContext } from 'react-hook-form';
import { ExtractNativePropsFromDefault } from 'types/ExtractNativePropsFromDefault';
import { HoneyPot } from 'utils/forms/honeyPot';
import { useScrollToFirstError } from 'utils/forms/useScrollToFirstError';
import { twMergeCustom } from 'utils/twMerge';

type NativeProps = ExtractNativePropsFromDefault<
    FormHTMLAttributes<HTMLFormElement>,
    never,
    'onSubmit' | 'style' | 'onKeyDown'
>;

type FormProps = NativeProps & {
    formName: string;
    honeyPot?: HoneyPot;
    preventEnterSubmission?: boolean;
};

export const Form: FC<FormProps> = ({
    onSubmit,
    style,
    children,
    className,
    tid,
    formName,
    honeyPot,
    preventEnterSubmission = false,
    onKeyDown,
}) => {
    const formProviderMethods = useFormContext();

    const controlledOnSubmitHandler = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        // formProviderMethods may be null probably when it is not used in FormProvider context - see https://github.com/react-hook-form/react-hook-form/discussions/3894
        if (!formProviderMethods?.formState.isSubmitting && onSubmit !== undefined) {
            onSubmit(event);
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
        if (preventEnterSubmission && event.key === 'Enter' && event.target instanceof HTMLElement) {
            const targetTagName = event.target.tagName.toLowerCase();

            if (targetTagName !== 'button' && targetTagName !== 'textarea') {
                event.preventDefault();
            }
        }

        onKeyDown?.(event);
    };

    useScrollToFirstError(formName, formProviderMethods);

    return (
        /* biome-ignore lint/a11y/noNoninteractiveElementInteractions: Form submission belongs on the form element. */
        <form
            noValidate
            className={className}
            data-tid={tid}
            style={style}
            onKeyDown={handleKeyDown}
            onSubmit={controlledOnSubmitHandler}
        >
            {honeyPot !== undefined && <HoneyPotInput fieldName={honeyPot.fieldName} />}
            {children}
        </form>
    );
};

export const FormHeading: FC = ({ children, className }) => {
    return <legend className={twMergeCustom('h4 contents', className)}>{children}</legend>;
};

export const FormContentWrapper: FC = ({ children, className }) => {
    return <div className={twMergeCustom('flex w-full flex-col gap-5', className)}>{children}</div>;
};

// the sections of a form sit on the page background and the second and every next one is separated by a double gap,
// so the fields align with the page or popup title; a scrolling popup content then needs `-mx-1 px-1`,
// so it does not clip the hover rings and focus outlines
export const FormBlockWrapper: FC = ({ children, className }) => {
    return (
        <fieldset className={twMergeCustom('flex min-w-0 flex-col gap-5 not-first:pt-5', className)}>
            {children}
        </fieldset>
    );
};

export const FormBlockAgreements: FC = ({ children, className }) => {
    return <fieldset className={twMergeCustom('flex flex-col gap-4 py-6', className)}>{children}</fieldset>;
};

export const FormButtonWrapper: FC = ({ children, className }) => {
    return <div className={twMergeCustom('flex justify-center', className)}>{children}</div>;
};
