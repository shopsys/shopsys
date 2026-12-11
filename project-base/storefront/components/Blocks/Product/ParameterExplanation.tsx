import { InfoIcon } from 'components/Basic/Icon/InfoIcon';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { twJoin } from 'tailwind-merge';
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
                className={twJoin(
                    'relative inline-flex pointer-coarse:size-11 size-8 shrink-0 cursor-help items-center justify-center rounded-full motion-safe:transition-colors',
                    // the hit area reaches over the line (a 16px heading, a row of the table) instead of making it taller,
                    // so a parameter with an explanation keeps the spacing of the others
                    '-my-2 pointer-coarse:-my-3.5',
                    // a ghost icon button: a muted icon that gets a surface on hover and keeps it while its tooltip is open
                    'text-icon-button-ghost-icon-default hover:bg-icon-button-ghost-bg-hovered hover:text-icon-button-ghost-icon-hovered',
                    'active:bg-icon-button-ghost-bg-active active:text-icon-button-ghost-icon-active',
                    'data-[state=delayed-open]:bg-icon-button-ghost-bg-hovered data-[state=delayed-open]:text-icon-button-ghost-icon-hovered',
                    'data-[state=instant-open]:bg-icon-button-ghost-bg-hovered data-[state=instant-open]:text-icon-button-ghost-icon-hovered',
                )}
                type="button"
            >
                <InfoIcon aria-hidden="true" className="size-5" />
            </button>
        </Tooltip>
    );
};
