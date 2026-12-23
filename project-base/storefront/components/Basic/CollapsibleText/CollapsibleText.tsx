import { ArrowSecondaryIcon } from 'components/Basic/Icon/ArrowSecondaryIcon';
import { m, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getHtmlWithResponsiveImages } from 'utils/parsing/getHtmlWithResponsiveImages';
import { twMergeCustom } from 'utils/twMerge';

type CollapsibleTextProps = {
    text: string;
    textClassName?: string;
};

export const CollapsibleText: FC<CollapsibleTextProps> = ({ text, textClassName }) => {
    const { t } = useTranslation();
    const [showFullDescription, setShowFullDescription] = useState(false);
    const [shouldShowButton, setShouldShowButton] = useState(false);
    const [collapsedHeight, setCollapsedHeight] = useState<number | null>(null);
    const [collapseScrollTarget, setCollapseScrollTarget] = useState<number | null>(null);
    const textRef = useRef<HTMLDivElement>(null);
    const hasInteractedRef = useRef(false);
    const shouldReduceMotion = useReducedMotion();
    const htmlWithResponsiveImages = useMemo(() => getHtmlWithResponsiveImages(text), [text]);

    useEffect(() => {
        const textElement = textRef.current;

        if (!textElement) {
            return undefined;
        }

        const updateHeight = () => {
            const height = Number.parseFloat(getComputedStyle(textElement).lineHeight) * 4;
            setCollapsedHeight(height);
            setShouldShowButton(textElement.scrollHeight > height);
        };

        const resizeObserver = new ResizeObserver(updateHeight);
        updateHeight();
        resizeObserver.observe(textElement);

        return () => resizeObserver.disconnect();
    }, [text]);

    useEffect(() => {
        if (collapseScrollTarget === null) {
            return undefined;
        }

        let previousScrollY = window.scrollY;
        let isCancelled = false;
        const cancelCollapse = () => {
            isCancelled = true;
            setCollapseScrollTarget(null);
        };
        const collapseAtTarget = () => {
            if (isCancelled) {
                return;
            }

            if (window.scrollY <= collapseScrollTarget + 1) {
                setCollapseScrollTarget(null);
                setShowFullDescription(false);
            } else if (window.scrollY > previousScrollY) {
                cancelCollapse();
            }
            previousScrollY = window.scrollY;
        };

        const cancellationEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'scrollend'];
        for (const event of cancellationEvents) {
            window.addEventListener(event, cancelCollapse, { passive: true });
        }
        window.addEventListener('scroll', collapseAtTarget, { passive: true });
        collapseAtTarget();

        return () => {
            window.removeEventListener('scroll', collapseAtTarget);
            for (const event of cancellationEvents) {
                window.removeEventListener(event, cancelCollapse);
            }
        };
    }, [collapseScrollTarget]);

    const handleButtonClick = () => {
        hasInteractedRef.current = true;

        if (showFullDescription) {
            const textElement = textRef.current;
            const textTop = textElement?.getBoundingClientRect().top ?? 0;
            const scrollMargin = textElement
                ? Number.parseFloat(getComputedStyle(textElement).scrollMarginTop) || 0
                : 0;

            if (textTop >= scrollMargin) {
                setShowFullDescription(false);
                setCollapseScrollTarget(null);
                return;
            }

            const target = Math.max(0, window.scrollY + textTop - scrollMargin);
            setCollapseScrollTarget(target);
            window.scrollTo({ top: target, behavior: shouldReduceMotion ? 'instant' : 'smooth' });

            if (window.scrollY <= target + 1) {
                setShowFullDescription(false);
                setCollapseScrollTarget(null);
            }
        } else {
            setShowFullDescription(true);
        }
    };

    return (
        <div className="flex w-full flex-col items-start gap-2">
            <m.div
                animate={{ height: showFullDescription || !shouldShowButton ? 'auto' : (collapsedHeight ?? 'auto') }}
                initial={false}
                transition={{ type: 'tween', duration: shouldReduceMotion || !hasInteractedRef.current ? 0 : 0.3 }}
                className={twMergeCustom(
                    'relative max-w-2xl overflow-hidden',
                    !showFullDescription &&
                        shouldShowButton &&
                        "after:bg-linear-to-t/srgb after:from-background-default after:pointer-events-none after:absolute after:bottom-0 after:left-0 after:h-6 after:w-full after:to-transparent after:content-['']",
                    textClassName,
                )}
            >
                <div
                    dangerouslySetInnerHTML={{ __html: htmlWithResponsiveImages }}
                    className={twJoin(
                        'user-text scroll-mt-fixed-header',
                        !hasInteractedRef.current && 'max-h-[4lh] overflow-hidden',
                    )}
                    ref={textRef}
                />
            </m.div>

            <button
                aria-expanded={showFullDescription}
                type="button"
                className={twJoin(
                    'group font-secondary text-link-default hover:text-link-hovered flex cursor-pointer items-center gap-2 text-sm font-semibold no-underline',
                    !shouldShowButton && 'invisible',
                )}
                onClick={handleButtonClick}
            >
                {showFullDescription ? t('Close full description') : t('Open full description')}
                <ArrowSecondaryIcon
                    className={twJoin(
                        'size-3 transition-transform',
                        showFullDescription ? 'rotate-180 group-hover:-translate-y-0.5' : 'group-hover:translate-y-0.5',
                    )}
                />
            </button>
        </div>
    );
};
