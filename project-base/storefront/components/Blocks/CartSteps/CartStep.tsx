import { CheckmarkIcon } from 'components/Basic/Icon/CheckmarkIcon';
import { PageType } from 'store/slices/createPageLoadingStateSlice';
import { twJoin } from 'tailwind-merge';
import { useCartStepNavigation } from 'utils/cart/useCartStepNavigation';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type CartStepProps = {
    step: number;
    activeStep: number;
    url: string;
    pageType: PageType;
    label: string;
    onClickHandler: ReturnType<typeof useCartStepNavigation>['handleStepClick'];
    isClickable?: boolean;
    isUnavailable?: boolean;
};

export const CartStep: FC<CartStepProps> = ({
    step,
    activeStep,
    url,
    pageType,
    label,
    onClickHandler,
    isClickable,
    isUnavailable = false,
}) => {
    const { t } = useTranslation();
    const isDisabled = isUnavailable || (activeStep === 1 && step === 3 && !isClickable) || activeStep === step;
    const isCompleted = step < activeStep;
    // the checkmark of a finished step is hidden from screen readers, so the name of the button says it
    const ariaLabel = isCompleted
        ? t('Go to {{ step }} step, completed', { ns: 'accessibility', step })
        : t('Go to {{ step }} step', { ns: 'accessibility', step });

    return (
        <li>
            <button
                aria-current={step === activeStep ? 'step' : undefined}
                aria-label={ariaLabel}
                disabled={isDisabled}
                tabIndex={0}
                className={twJoin(
                    'group flex max-w-17.5 flex-col items-center gap-2.5 outline-hidden md:max-w-none lg:flex-row lg:gap-5',
                    'rounded-control',
                    isDisabled ? 'cursor-default' : 'cursor-pointer',
                )}
                onClick={() => onClickHandler(step, url, pageType)(activeStep)}
            >
                <span
                    className={twJoin(
                        'flex size-11 items-center justify-center rounded-full',
                        step === activeStep
                            ? 'bg-text-accent text-text-inverted'
                            : 'bg-background-accent-less text-text-accent',
                    )}
                >
                    {/* a finished step shows a checkmark, the step number stays in the accessible name of the button */}
                    {isCompleted ? (
                        <CheckmarkIcon aria-hidden="true" className="size-5" />
                    ) : (
                        <span className="h4">{step}</span>
                    )}
                </span>

                <span
                    className={twJoin(
                        // the current step stands out by the accent color and the semibold weight, the other steps are regular text
                        'text-xs lg:text-lg',
                        !isDisabled && 'group-hover:text-link-hovered',
                        step === activeStep && 'text-text-accent font-semibold',
                    )}
                >
                    {label}
                </span>
            </button>
        </li>
    );
};
