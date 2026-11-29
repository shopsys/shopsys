import { InfoIcon } from 'components/Basic/Icon/InfoIcon';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type ParameterExplanationProps = {
    name: string;
    explanation?: string | null;
};

export const ParameterExplanation = ({ name, explanation }: ParameterExplanationProps) => {
    const { t } = useTranslation();

    if (!explanation) {
        return null;
    }

    return (
        <Tooltip openOnClick label={explanation}>
            <button
                aria-label={t('Explanation for {{ parameterName }}', { ns: 'accessibility', parameterName: name })}
                className="relative inline-flex pointer-coarse:size-11 size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-link-default hover:bg-background-accent-less focus-visible:outline-2 focus-visible:outline-link-default focus-visible:outline-offset-2 active:text-link-hovered data-[state=delayed-open]:bg-background-accent-less data-[state=instant-open]:bg-background-accent-less motion-safe:transition-colors"
                type="button"
            >
                <InfoIcon aria-hidden="true" className="size-5" />
            </button>
        </Tooltip>
    );
};
