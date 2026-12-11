import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { KeyboardEvent, ReactElement, useEffect, useRef, useState } from 'react';
import { twJoin } from 'tailwind-merge';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

type TooltipProps = {
    label?: string;
    placement?: TooltipPlacement;
    children: ReactElement;
    disabled?: boolean;
    openOnClick?: boolean;
};

const OFFSET = 8;
const OPEN_DELAY_MS = 250;
const SKIP_DELAY_MS = 300;

export const Tooltip: FC<TooltipProps> = ({
    children,
    label,
    placement = 'top',
    disabled = false,
    openOnClick = false,
}) => {
    const [isOpen, setIsOpen] = useState(false);

    const contentRef = useRef<HTMLDivElement>(null);
    const wasOpenOnTouchStart = useRef(false);

    const scrollExplanation = (event: KeyboardEvent<HTMLButtonElement>) => {
        const content = contentRef.current;
        if (!content || content.scrollHeight <= content.clientHeight) {
            return;
        }

        switch (event.key) {
            case 'PageDown':
                content.scrollTop += content.clientHeight;
                break;
            case 'PageUp':
                content.scrollTop -= content.clientHeight;
                break;
            default:
                return;
        }
        event.preventDefault();
    };

    useEffect(() => {
        if (disabled) {
            setIsOpen(false);
        }
    }, [disabled]);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handleClose = () => setIsOpen(false);
        window.addEventListener('blur', handleClose);
        document.addEventListener('visibilitychange', handleClose);

        return () => {
            window.removeEventListener('blur', handleClose);
            document.removeEventListener('visibilitychange', handleClose);
        };
    }, [isOpen]);

    if (!label) {
        return children;
    }

    return (
        <TooltipPrimitive.Root
            disableHoverableContent={openOnClick ? false : undefined}
            open={!disabled && isOpen}
            onOpenChange={(nextIsOpen) => setIsOpen(!disabled && nextIsOpen)}
        >
            <TooltipPrimitive.Trigger
                asChild
                onKeyDown={openOnClick ? scrollExplanation : undefined}
                onPointerDown={
                    openOnClick
                        ? (event) => {
                              // Keep the hovered explanation mounted while the mouse button is held.
                              if (event.pointerType === 'mouse' && event.button === 0 && isOpen) {
                                  event.preventDefault();
                                  event.stopPropagation();
                                  event.currentTarget.focus({ preventScroll: true });
                              }
                              wasOpenOnTouchStart.current = event.pointerType === 'touch' && isOpen;
                          }
                        : undefined
                }
                onClick={
                    openOnClick
                        ? (event) => {
                              event.preventDefault();
                              const isClosingTap = event.detail > 0 && wasOpenOnTouchStart.current;
                              setIsOpen(!disabled && !isClosingTap);
                              wasOpenOnTouchStart.current = false;
                          }
                        : undefined
                }
            >
                {children}
            </TooltipPrimitive.Trigger>

            <TooltipPrimitive.Portal>
                <TooltipPrimitive.Content
                    ref={contentRef}
                    className={twJoin(
                        'tooltip wrap-anywhere z-maximum block max-w-[min(24rem,calc(100vw-2rem))] origin-(--radix-tooltip-content-transform-origin) scale-100 rounded-detail bg-background-dark text-text-inverted opacity-100 shadow-sm motion-safe:starting:scale-[0.96] motion-safe:starting:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-140 motion-safe:ease-out',
                        openOnClick
                            ? 'max-h-(--radix-tooltip-content-available-height) overflow-y-auto overscroll-contain whitespace-pre-line px-3 py-2 text-sm leading-5'
                            : 'pointer-events-none px-2 py-1 text-xs leading-4',
                    )}
                    collisionPadding={openOnClick ? OFFSET : undefined}
                    onMouseDown={openOnClick ? (event) => event.preventDefault() : undefined}
                    onEscapeKeyDown={openOnClick ? (event) => event.stopPropagation() : undefined}
                    side={placement}
                    sideOffset={OFFSET}
                >
                    {label}
                </TooltipPrimitive.Content>
            </TooltipPrimitive.Portal>
        </TooltipPrimitive.Root>
    );
};

export const TooltipProvider: FC = ({ children }) => (
    <TooltipPrimitive.Provider disableHoverableContent delayDuration={OPEN_DELAY_MS} skipDelayDuration={SKIP_DELAY_MS}>
        {children}
    </TooltipPrimitive.Provider>
);
