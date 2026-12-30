import { CloseIcon } from 'components/Basic/Icon/CloseIcon';
import { IconButton } from 'components/Forms/Button/IconButton';
import { DRAWER_WIDTH_CLASS_NAME } from 'config/constants';
import { TIDs } from 'cypress/tids';
import { AnimatePresence, m } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { RemoveScroll } from 'react-remove-scroll';
import { useSessionStore } from 'store/useSessionStore';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { useFocusTrap } from 'utils/useFocusTrap';
import { useKeypress } from 'utils/useKeyPress';
import { useVisualViewport } from 'utils/useVisualViewport';
import useWindowDimensions from 'utils/useWindowDimensions';

const Overlay = dynamic(() => import('components/Basic/Overlay/Overlay').then((component) => component.Overlay));

type PopupSize = 'small' | 'medium' | 'large';

const popupWidthClassNameBySize: Record<PopupSize, string> = {
    small: 'w-[min(32rem,calc(100vw-2.5rem))]',
    medium: 'w-[min(50rem,calc(100vw-2.5rem))]',
    large: 'w-[min(72rem,calc(100vw-2.5rem))]',
};

type PopupProps = {
    title: string;
    ariaDescription?: string;
    hideCloseButton?: boolean;
    isTitleHidden?: boolean;
    isDrawer?: boolean;
    isFullScreenOnMobile?: boolean;
    contentClassName?: string;
    headerClassName?: string;
    focusFallbackSelector?: string;
    key?: string;
    children?: React.ReactNode;
    className?: string;
    role?: 'dialog' | 'alertdialog';
    size?: PopupSize;
    onClose?: () => void;
};

export const Popup: React.FC<PopupProps> = ({
    title,
    ariaDescription,
    children,
    hideCloseButton,
    isTitleHidden,
    isDrawer = false,
    isFullScreenOnMobile = false,
    className,
    contentClassName,
    headerClassName,
    focusFallbackSelector,
    key,
    role = 'dialog',
    size = 'medium',
    onClose,
}) => {
    const { t } = useTranslation();
    const closePortalContent = useSessionStore((s) => s.closePortalContent);
    const windowDimensions = useWindowDimensions();
    const visualViewport = useVisualViewport(isFullScreenOnMobile);
    const [popupPositions, setPopupPositions] = useState({ left: 0, top: 0 });
    const [isPopupVisible, setIsPopupVisible] = useState(true);
    const popupRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const popupId = useId();
    const titleId = `${popupId}-title`;
    const descriptionId = ariaDescription ? `${popupId}-description` : undefined;
    const storeCurrentFocus = useSessionStore((s) => s.storeCurrentFocus);

    const completeClosePopup = () => {
        if (onClose) {
            onClose();

            return;
        }

        closePortalContent();
    };

    const handleClosePopup = () => {
        if (isDrawer) {
            setIsPopupVisible(false);
            return;
        }

        completeClosePopup();
    };

    // Focus must be established before paint so form auto-focus cannot remain behind the modal.
    useLayoutEffect(() => {
        storeCurrentFocus(focusFallbackSelector);
        (titleRef.current ?? popupRef.current)?.focus({ preventScroll: true });
    }, [focusFallbackSelector, storeCurrentFocus]);

    useLayoutEffect(() => {
        if (!popupRef.current) {
            return undefined;
        }

        const updatePosition = () => {
            if (popupRef.current) {
                setPopupPositions({
                    left: Math.round(windowDimensions.width / 2 - popupRef.current.offsetWidth / 2 - 20),
                    top: Math.round(windowDimensions.height / 2 - popupRef.current.offsetHeight / 2),
                });
            }
        };

        updatePosition();

        const observer = new ResizeObserver(updatePosition);
        observer.observe(popupRef.current);

        return () => {
            observer.disconnect();
        };
    }, [windowDimensions]);

    const isTopMostOpenDialog = () => {
        const openDialogs = document.querySelectorAll('[role="dialog"], [role="alertdialog"]');

        return openDialogs[openDialogs.length - 1] === popupRef.current;
    };

    useKeypress('Escape', () => {
        if (isTopMostOpenDialog()) {
            handleClosePopup();
        }
    });

    useFocusTrap(popupRef);

    return (
        <div className="z-aboveOverlay fixed inset-0" key={key}>
            <RemoveScroll>
                <Overlay className="z-modalOverlay" isActive onClick={handleClosePopup} />

                <AnimatePresence onExitComplete={completeClosePopup}>
                    {isPopupVisible && (
                        <m.div
                            key="popup"
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            aria-describedby={descriptionId}
                            aria-labelledby={titleId}
                            aria-modal="true"
                            data-tid={TIDs.layout_popup}
                            exit={isDrawer ? { x: '100%' } : { opacity: 0, scale: 0.8 }}
                            ref={popupRef}
                            role={role}
                            tabIndex={-1}
                            transition={{ duration: 0.2 }}
                            className={twMergeCustom(
                                'z-maximum bg-background-default fixed mx-5 flex max-h-[80vh] cursor-auto flex-col rounded-md p-5 shadow-2xl focus-visible:outline-hidden',
                                popupWidthClassNameBySize[size],
                                isDrawer && 'mx-0 h-dvh max-h-none rounded-none',
                                isDrawer && DRAWER_WIDTH_CLASS_NAME,
                                isFullScreenOnMobile &&
                                    'max-vl:top-(--visual-viewport-top,0px)! max-vl:left-0! max-vl:mx-0 max-vl:h-(--visual-viewport-height,100dvh) max-vl:max-h-none max-vl:w-full max-vl:rounded-none max-vl:p-0',
                                className,
                            )}
                            initial={isDrawer ? { x: '100%' } : { opacity: 0, scale: 0.8 }}
                            style={{
                                left: isDrawer ? undefined : popupPositions.left,
                                right: isDrawer ? 0 : undefined,
                                top: isDrawer ? 0 : popupPositions.top,
                                ...(visualViewport !== null && {
                                    '--visual-viewport-height': `${visualViewport.height}px`,
                                    '--visual-viewport-top': `${visualViewport.offsetTop}px`,
                                }),
                            }}
                            onMouseDown={(event) => {
                                event.stopPropagation();
                            }}
                            onTouchMove={(event) => {
                                event.stopPropagation();
                            }}
                        >
                            <div
                                className={twMergeCustom(
                                    'mb-3 flex justify-between',
                                    isFullScreenOnMobile &&
                                        'max-vl:mb-0 max-vl:shrink-0 max-vl:items-center max-vl:pt-3 max-vl:pr-2 max-vl:pb-2 max-vl:pl-5',
                                    headerClassName,
                                )}
                            >
                                <h2
                                    aria-describedby={descriptionId}
                                    className={twMergeCustom('h3 outline-hidden', isTitleHidden && 'sr-only')}
                                    id={titleId}
                                    ref={titleRef}
                                    tabIndex={-1}
                                >
                                    {title}
                                </h2>

                                {!hideCloseButton && (
                                    <IconButton
                                        Icon={CloseIcon}
                                        ariaLabel={t('Close popup', { ns: 'accessibility' })}
                                        className={twMergeCustom('ml-auto', isFullScreenOnMobile && 'max-vl:size-11')}
                                        ref={closeButtonRef}
                                        shape="rounded"
                                        size="small"
                                        title={t('Close popup')}
                                        variant="ghost"
                                        onClick={handleClosePopup}
                                    />
                                )}
                            </div>

                            {ariaDescription && (
                                <p className="sr-only" id={descriptionId}>
                                    {ariaDescription}
                                </p>
                            )}

                            <div className={twMergeCustom(contentClassName)}>{children}</div>
                        </m.div>
                    )}
                </AnimatePresence>
            </RemoveScroll>
        </div>
    );
};
