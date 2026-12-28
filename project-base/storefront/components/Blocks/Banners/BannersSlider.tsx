import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { TIDs } from 'cypress/tids';
import { TypeSliderItemFragment } from 'graphql/requests/sliderItems/fragments/SliderItemFragment.generated';
import { onGtmPromotionClickEventHandler } from 'gtm/handlers/onGtmPromotionClickEventHandler';
import { mapGtmBannerPromotion } from 'gtm/mappers/mapGtmBannerPromotion';
import { GtmPromotionType } from 'gtm/types/events';
import { useGtmPromotionListViewEvent } from 'gtm/utils/pageReadyEvents/useGtmPromotionListViewEvent';
import { type TouchEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSwipeable } from 'react-swipeable';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { clamp } from 'utils/numbers/clamp';
import { getPageTypeKey } from 'utils/page/getPageTypeKey';
import { getSkeletonTypeFromLink } from 'utils/skeleton/getSkeletonTypeFromLink';
import { isTextSelected } from 'utils/ui/isTextSelected';
import { usePrefersReducedMotion } from 'utils/usePrefersReducedMotion';
import { Banner } from './Banner';
import { BannersNavigation } from './BannersNavigation';
import { BannersRotationButton } from './BannersRotationButton';

const SLIDE_DURATION_MS = 500;
const SLIDER_AUTOMATIC_SLIDE_INTERVAL = 5000 as const;

type BannersSliderProps = {
    sliderItems: TypeSliderItemFragment[];
};

export const BannersSlider: FC<BannersSliderProps> = ({ sliderItems }) => {
    const { t } = useTranslation();
    const numItems = sliderItems.length;
    const prefersReducedMotion = usePrefersReducedMotion();
    const [activeIndex, setActiveIndex] = useState(0);
    const [rotationChoice, setRotationChoice] = useState<boolean | null>(null);
    const [focused, setFocused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [touching, setTouching] = useState(false);
    // The customer's explicit choice wins; until then the slider rotates only when the system allows motion.
    const isRotationOn = rotationChoice ?? !prefersReducedMotion;
    const isRotating = isRotationOn && !(focused || hovered || touching);
    const focusAfterMove = useRef(false);
    const suppressDragClick = useRef(false);

    const slideAnimations = useRef<Animation[]>([]);
    const trackRef = useRef<HTMLDivElement>(null);
    const focusActiveBanner = () => {
        trackRef.current?.querySelector<HTMLAnchorElement>('a[tabindex="0"]')?.focus({ preventScroll: true });
    };

    useLayoutEffect(() => {
        if (focusAfterMove.current || trackRef.current?.contains(document.activeElement)) {
            focusAfterMove.current = false;
            focusActiveBanner();
        }
    }, [activeIndex]);

    const moveToSlide = useCallback(
        (index: number, focusBanner = false, direction = Math.sign(index - activeIndex)) => {
            const track = trackRef.current;
            if (!track) {
                return;
            }

            if (index === activeIndex) {
                if (focusBanner) {
                    focusActiveBanner();
                }
                return;
            }

            focusAfterMove.current = focusBanner;
            const interrupted = slideAnimations.current.some((animation) => animation.playState === 'running');
            slideAnimations.current.forEach((animation) => animation.cancel());
            track.scrollLeft = index * track.clientWidth;

            if (!interrupted && !prefersReducedMotion) {
                // Animate the banner content while its link stays at its native scroll snap position.
                const outgoing = track.children[activeIndex].firstElementChild!;
                const incoming = track.children[index].firstElementChild!;
                const offset = index - activeIndex;
                const timing = { duration: SLIDE_DURATION_MS, easing: 'ease-in-out' };
                slideAnimations.current = [
                    outgoing.animate(
                        [
                            { transform: `translateX(${offset * 100}%)` },
                            { transform: `translateX(${(offset - direction) * 100}%)` },
                        ],
                        timing,
                    ),
                    incoming.animate([{ transform: `translateX(${direction * 100}%)` }, { transform: 'none' }], timing),
                ];
            }
            setActiveIndex(index);
        },
        [activeIndex, prefersReducedMotion],
    );

    useEffect(() => {
        if (!isRotating || numItems < 2) {
            return;
        }

        const timeout = setTimeout(
            () => moveToSlide((activeIndex + 1) % numItems, false, 1),
            SLIDER_AUTOMATIC_SLIDE_INTERVAL,
        );

        return () => clearTimeout(timeout);
    }, [activeIndex, isRotating, moveToSlide, numItems]);

    const handleTouchChange = (event: TouchEvent<HTMLDivElement>) => {
        setTouching(
            Array.from(event.touches).some(
                (touch) => touch.target instanceof Node && event.currentTarget.contains(touch.target),
            ),
        );
    };

    const toggleRotation = () => {
        // The button is focused or hovered when activated, so its own temporary pause must not hold back the rotation.
        setFocused(false);
        setHovered(false);
        setRotationChoice(!isRotationOn);
    };

    // Must not rely on the focus pause: Safari does not focus a clicked button, so the chosen banner would rotate away.
    const stopRotation = () => setRotationChoice(false);

    const selectSlide = (index: number, focusBanner: boolean) => {
        stopRotation();
        moveToSlide(index, focusBanner);
    };

    const moveByOne = (direction: 1 | -1) => {
        stopRotation();
        moveToSlide((activeIndex + direction + numItems) % numItems, false, direction);
    };

    const handleSwipe = (direction: 1 | -1, eventType: string) => {
        if (isTextSelected()) {
            return;
        }

        suppressDragClick.current = eventType === 'mouseup';
        moveByOne(direction);
    };

    const handlers = useSwipeable({
        onTouchStartOrOnMouseDown: () => {
            suppressDragClick.current = false;
        },
        onSwipedLeft: ({ event }) => handleSwipe(1, event.type),
        onSwipedRight: ({ event }) => handleSwipe(-1, event.type),
        preventScrollOnSwipe: true,
        trackMouse: true,
    });

    const promotions: GtmPromotionType[] = sliderItems.map(mapGtmBannerPromotion);
    useGtmPromotionListViewEvent(promotions);

    return (
        <div
            className="flex flex-col"
            data-tid={TIDs.banners_slider}
            onTouchCancel={handleTouchChange}
            onTouchEnd={handleTouchChange}
            onTouchStart={handleTouchChange}
            onFocusCapture={() => setFocused(true)}
            onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    setFocused(false);
                }
            }}
            // Unlike pointerenter, pointerover fires again on the next element, so hover pauses a started rotation.
            onPointerOver={(event) => {
                if (event.pointerType === 'mouse') {
                    setHovered(true);
                }
            }}
            onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') {
                    setHovered(false);
                }
            }}
        >
            <div
                {...handlers}
                className="vl:hover:shadow-lg vl:motion-safe:transition-shadow vl:motion-safe:duration-300 relative overflow-clip rounded-xl"
            >
                <div
                    ref={trackRef}
                    className="hide-scrollbar flex touch-pan-y touch-pinch-zoom snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
                    onScroll={(event) => {
                        const { scrollLeft, clientWidth } = event.currentTarget;
                        if (clientWidth > 0) {
                            setActiveIndex(clamp(Math.round(scrollLeft / clientWidth), 0, numItems - 1));
                        }
                    }}
                >
                    {sliderItems.map((item, index) => {
                        const isActive = index === activeIndex;

                        return (
                            <ExtendedNextLink
                                key={item.uuid}
                                preventRedirectOnTextSelection
                                aria-hidden={!isActive || undefined}
                                className="group focus-visible:outline-focus-ring grid min-w-0 flex-[0_0_100%] snap-start rounded-xl no-underline! select-none focus-visible:outline-2 focus-visible:-outline-offset-2"
                                data-focus-color="preserve"
                                draggable={false}
                                href={item.link}
                                skeletonType={
                                    item.routeName ? getPageTypeKey(item.routeName) : getSkeletonTypeFromLink(item.link)
                                }
                                tabIndex={isActive ? 0 : -1}
                                aria-label={t('{{ slideName }}, slide {{ current }} of {{ total }}', {
                                    slideName:
                                        item.description || item.buttonText
                                            ? `${item.name}, ${item.buttonText || t('Show more')}`
                                            : item.name,
                                    current: index + 1,
                                    total: numItems,
                                })}
                                onClick={() => onGtmPromotionClickEventHandler(promotions[index], item.link)}
                                onClickCapture={(event) => {
                                    if (suppressDragClick.current && event.detail > 0) {
                                        suppressDragClick.current = false;
                                        event.preventDefault();
                                        event.stopPropagation();
                                    }
                                }}
                            >
                                <Banner banner={item} isFirst={index === 0} />
                            </ExtendedNextLink>
                        );
                    })}
                </div>
                {numItems > 1 && <BannersRotationButton isRotationOn={isRotationOn} onClick={toggleRotation} />}
            </div>
            {numItems > 1 && (
                <BannersNavigation
                    activeIndex={activeIndex}
                    isRotating={isRotating}
                    sliderItems={sliderItems}
                    onMove={moveByOne}
                    onSelect={selectSlide}
                />
            )}
        </div>
    );
};
