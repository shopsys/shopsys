import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { Button } from 'components/Forms/Button/Button';
import { useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { getErrorIdentifier, ignoreError } from 'utils/errors/ignoredErrors';
import {
    buildValidationDisplayMessage,
    getEffectiveErrorCode,
    hasValidationErrors,
    parseGraphqlErrorFromJson,
} from 'utils/errors/parseGraphqlError';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { CopyToClipboardState, useCopyToClipboard } from 'utils/useCopyToClipboard';

type CopyTextBlockProps = {
    textToCopy: string;
    onIgnore?: () => void;
};

type DisplayError = {
    errorCode: string | number | null;
    userCode: string | null;
    message: string;
    fullDetails: string;
    hasDetails: boolean;
};

const parseErrorForDisplay = (text: string): DisplayError => {
    const parsed = parseGraphqlErrorFromJson(text);

    if (parsed === null) {
        // Not valid JSON or not a GraphQL error structure
        return {
            errorCode: null,
            userCode: null,
            message: text,
            fullDetails: text,
            hasDetails: false,
        };
    }

    const formatted = JSON.stringify(JSON.parse(text), null, 2);
    const errorCode = getEffectiveErrorCode(parsed);

    // Use validation messages if the main message is generic "validation"
    const displayMessage =
        parsed.message === 'validation' && hasValidationErrors(parsed)
            ? buildValidationDisplayMessage(parsed.validationErrors!)
            : parsed.message;

    return {
        errorCode,
        userCode: parsed.userCode,
        message: displayMessage,
        fullDetails: formatted,
        hasDetails: true,
    };
};

type IgnoreButtonState = 'default' | 'ignored';

export const CopyTextBlock: FC<CopyTextBlockProps> = ({ textToCopy, onIgnore }) => {
    const { t } = useTranslation();
    const { copyState, copyToClipboard } = useCopyToClipboard();
    const [ignoreButtonState, setIgnoreButtonState] = useState<IgnoreButtonState>('default');
    const [isDetailsExpanded, setIsDetailsExpanded] = useState(false);

    const { errorCode, userCode, message, fullDetails, hasDetails } = parseErrorForDisplay(textToCopy);
    const errorIdentifier = getErrorIdentifier(userCode, message);

    const copyButtonTextMap: Record<CopyToClipboardState, string> = {
        default: t('Copy'),
        copied: t('Copied'),
        failed: t('Copying failed'),
    };

    const ignoreButtonTextMap = {
        default: t('Ignore this error type'),
        ignored: t('Ignored! Dismissing...'),
    };

    const handleIgnore = () => {
        ignoreError(errorIdentifier, message);
        setIgnoreButtonState('ignored');
        setTimeout(() => {
            onIgnore?.();
        }, 500);
    };

    return (
        <div className="flex max-h-96 flex-col gap-3 overflow-auto rounded bg-background-default">
            <div className="px-3 pt-3">
                <p className="wrap-break-word whitespace-pre-line text-text-error">
                    {errorCode !== null && <span>{t('Error {{ errorCode }}', { errorCode })}: </span>}
                    {message}
                </p>
            </div>

            {hasDetails && (
                <div className="mx-3 rounded-xl">
                    <button
                        type="button"
                        className={twMergeCustom(
                            'flex w-full cursor-pointer items-center justify-between rounded-md border border-border-less bg-background-more p-2 text-left text-sm outline-hidden transition-[border-radius] duration-200 hover:text-button-inverted-text-hovered',
                            isDetailsExpanded && 'rounded-b-none',
                        )}
                        onClick={() => setIsDetailsExpanded(!isDetailsExpanded)}
                    >
                        <span>{t('Full error details')}</span>
                        <ArrowIcon
                            className={twJoin(
                                'size-4 transition-transform duration-200',
                                isDetailsExpanded && 'rotate-180',
                            )}
                        />
                    </button>

                    <div
                        className={twJoin(
                            'grid transition-[grid-template-rows] duration-200 ease-out',
                            isDetailsExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                        )}
                    >
                        <div className="overflow-hidden">
                            <pre className="wrap-break-word overflow-auto whitespace-pre-wrap rounded-b-md border-border-less border-x border-b bg-background-more p-3 text-xs">
                                {fullDetails}
                            </pre>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between gap-2 px-3 pb-2">
                <button
                    className="cursor-pointer text-text-secondary text-xs underline hover:text-text-default"
                    title={t('Ignore errors with identifier: {{ errorIdentifier }}', { errorIdentifier })}
                    type="button"
                    onClick={handleIgnore}
                >
                    {ignoreButtonTextMap[ignoreButtonState]}
                </button>
                <Button size="small" variant="secondary" onClick={() => copyToClipboard(fullDetails)}>
                    {copyButtonTextMap[copyState]}
                </Button>
            </div>
        </div>
    );
};
