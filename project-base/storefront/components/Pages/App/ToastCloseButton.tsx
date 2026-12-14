import { CloseIcon } from 'components/Basic/Icon/CloseIcon';
import { IconButton } from 'components/Forms/Button/IconButton';
import { TIDs } from 'cypress/tids';
import { useEffect, useRef, useState } from 'react';
import type { CloseButtonProps } from 'react-toastify';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';

/**
 * The close button of a message with a ring around it that empties as the message times out. The hidden progress bar
 * of react-toastify stays the timer: it closes the message and pauses while the pointer or the focus is in it and while
 * the window is in the background. The ring takes its duration and its pauses and starts again with an updated message.
 */
// a plain function, react-toastify takes a render function for its close button
export const ToastCloseButton = ({ closeToast }: CloseButtonProps) => {
    const { t } = useTranslation();
    const wrapperRef = useRef<HTMLSpanElement>(null);
    const ringRef = useRef<SVGCircleElement>(null);
    const [hasTimer, setHasTimer] = useState(false);

    useEffect(() => followMessageTimer(wrapperRef.current, ringRef.current, setHasTimer), []);

    return (
        // the round button sits inside the ring with a gap, so its hover never touches the ring
        <span ref={wrapperRef} className="relative ml-auto flex size-7 shrink-0 items-center justify-center">
            <IconButton
                Icon={CloseIcon}
                className="toast-close-button"
                size="xsmall"
                tid={TIDs.toast_close_button}
                title={t('Close')}
                variant="ghost"
                onClick={() => closeToast(true)}
            />

            <svg
                aria-hidden
                className={twJoin(
                    'toast-timer pointer-events-none absolute inset-0 size-full -rotate-90',
                    !hasTimer && 'hidden',
                )}
                fill="none"
                viewBox="0 0 32 32"
            >
                <circle className="stroke-current opacity-25" cx="16" cy="16" r="15" strokeWidth="2" />
                <circle
                    ref={ringRef}
                    className="toast-timer-ring stroke-current"
                    cx="16"
                    cy="16"
                    pathLength={100}
                    r="15"
                    strokeDasharray={100}
                    strokeLinecap="round"
                    strokeWidth="2"
                />
            </svg>
        </span>
    );
};

const TIMER_SELECTOR = '.Toastify__progress-bar--animated';

const followMessageTimer = (
    wrapper: HTMLElement | null,
    ring: SVGCircleElement | null,
    setHasTimer: (hasTimer: boolean) => void,
) => {
    const message = wrapper?.closest<HTMLElement>('.Toastify__toast');

    if (!message || !ring) {
        return undefined;
    }

    let timer: HTMLElement | null = null;

    // the library sets the duration and the pause of its timer inline, so the ring copies them
    const copyTimerState = () => {
        if (!timer) {
            return;
        }

        ring.style.animationDuration = timer.style.animationDuration;
        ring.style.animationPlayState = timer.style.animationPlayState;
    };

    const timerObserver = new MutationObserver(copyTimerState);

    // an updated message gets a new timer, a message that does not time out has none (its duration is not a number)
    const followCurrentTimer = () => {
        const currentTimer = message.querySelector<HTMLElement>(TIMER_SELECTOR);
        const isTimingOut = !!currentTimer && Number.parseFloat(currentTimer.style.animationDuration) > 0;
        const nextTimer = isTimingOut ? currentTimer : null;

        setHasTimer(isTimingOut);

        if (nextTimer === timer) {
            return;
        }

        timer = nextTimer;
        timerObserver.disconnect();

        if (!timer) {
            return;
        }

        timerObserver.observe(timer, { attributes: true, attributeFilter: ['style'] });
        restartRing(ring);
        copyTimerState();
    };

    const messageObserver = new MutationObserver(followCurrentTimer);
    messageObserver.observe(message, { childList: true });
    followCurrentTimer();

    return () => {
        messageObserver.disconnect();
        timerObserver.disconnect();
    };
};

// a new timer starts the ring from full again
const restartRing = (ring: SVGCircleElement) => {
    ring.style.animationName = 'none';
    void ring.getBoundingClientRect();
    ring.style.animationName = '';
};
