import { SpinnerIcon } from 'components/Basic/Icon/SpinnerIcon';
import { UndoIcon } from 'components/Basic/Icon/UndoIcon';
import { Button } from 'components/Forms/Button/Button';
import { TIDs } from 'cypress/tids';
import { useEffect, useRef, useState } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { dismissToast, runWithToast } from 'utils/toasts/deferredToast';
import { showErrorMessage } from 'utils/toasts/showErrorMessage';

export const COMPARISON_UNDO_TOAST_ID = 'comparison-undo';

const keepUndoToastOpen = () =>
    runWithToast((toast) => toast.update(COMPARISON_UNDO_TOAST_ID, { autoClose: false }), COMPARISON_UNDO_TOAST_ID);

const pauseUndoToast = () =>
    runWithToast((toast) => toast.pause({ id: COMPARISON_UNDO_TOAST_ID }), COMPARISON_UNDO_TOAST_ID);

const resumeUndoToast = () =>
    runWithToast((toast) => toast.play({ id: COMPARISON_UNDO_TOAST_ID }), COMPARISON_UNDO_TOAST_ID);

export const ProductComparisonUndoAction: FC<{ onUndo: () => Promise<boolean> }> = ({ onUndo }) => {
    const { t } = useTranslation();
    const [pending, setPending] = useState(false);
    const mounted = useRef(true);
    const buttonRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);

    const dismiss = () => {
        if (!mounted.current) {
            return;
        }
        if (buttonRef.current?.contains(document.activeElement)) {
            requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-tid="page_title"]')?.focus());
        }
        dismissToast(COMPARISON_UNDO_TOAST_ID);
    };

    const handleUndo = async () => {
        setPending(true);
        keepUndoToastOpen();
        let success = false;
        try {
            success = await onUndo();
        } catch {
            showErrorMessage(t('Unable to add product to comparison.'));
        } finally {
            if (mounted.current) {
                if (success) {
                    dismiss();
                } else {
                    setPending(false);
                }
            }
        }
    };

    const handleBlur = (event: React.FocusEvent<HTMLButtonElement>) => {
        if (!pending && !event.currentTarget.contains(event.relatedTarget)) {
            resumeUndoToast();
        }
    };

    return (
        <div className="shrink-0" ref={buttonRef}>
            <Button
                onFocus={pauseUndoToast}
                onBlur={handleBlur}
                aria-busy={pending}
                className="text-text-default hover:text-text-default active:text-text-default"
                disabled={pending}
                size="small"
                tid={TIDs.comparison_undo_button}
                variant="tertiary"
                onClick={handleUndo}
            >
                {pending ? (
                    <SpinnerIcon aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                    <UndoIcon aria-hidden="true" className="size-4" />
                )}
                {t('Undo')}
            </Button>
        </div>
    );
};
