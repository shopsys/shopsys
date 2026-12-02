import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { TIDs } from 'cypress/tids';
import { TypeSliderItemFragment } from 'graphql/requests/sliderItems/fragments/SliderItemFragment.generated';
import { onGtmPromotionClickEventHandler } from 'gtm/handlers/onGtmPromotionClickEventHandler';
import { mapGtmBannerPromotion } from 'gtm/mappers/mapGtmBannerPromotion';
import { GtmPromotionType } from 'gtm/types/events';
import { useGtmPromotionListViewEvent } from 'gtm/utils/pageReadyEvents/useGtmPromotionListViewEvent';
import { type TouchEvent, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { useSwipeable } from 'react-swipeable';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getPageTypeKey } from 'utils/page/getPageTypeKey';
import { getSkeletonTypeFromLink } from 'utils/skeleton/getSkeletonTypeFromLink';
import { isTextSelected } from 'utils/ui/isTextSelected';
import { Banner } from './Banner';
import { BannersDot } from './BannersDot';
import { bannersReducer, getBannerOrderCSSProperty } from './bannersUtils';

const SLIDE_DURATION_MS = 500;
const SLIDER_AUTOMATIC_SLIDE_INTERVAL = 5000 as const;

type BannersSliderProps = {
    sliderItems: TypeSliderItemFragment[];
};

export const BannersSlider: FC<BannersSliderProps> = ({ sliderItems }) => {
    const { t } = useTranslation();
    const numItems = sliderItems.length;
    const [bannerSliderState, dispatchBannerSliderStateChange] = useReducer(bannersReducer, {
        sliderPosition: 0,
        previousPosition: 0,
        slideDirection: 'PREV',
    });
    const [focused, setFocused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [touching, setTouching] = useState(false);
    const paused = focused || hovered || touching;
    const focusAfterMove = useRef(false);
    const suppressDragClick = useRef(false);

    const trackRef = useRef<HTMLDivElement>(null);
    const movingForward = bannerSliderState.slideDirection === 'NEXT';
    const trackTransform = movingForward ? 'translateX(-100%)' : 'translateX(0)';

    const focusActiveBanner = () => {
        trackRef.current?.querySelector<HTMLAnchorElement>('a[tabindex="0"]')?.focus({ preventScroll: true });
    };

    useLayoutEffect(() => {
        if (focusAfterMove.current || trackRef.current?.contains(document.activeElement)) {
            focusAfterMove.current = false;
            focusActiveBanner();
        }

        if (
            bannerSliderState.previousPosition === bannerSliderState.sliderPosition ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        const runningAnimation = trackRef.current?.getAnimations()[0];
        if (runningAnimation) {
            // A second selection during a transition should immediately show the requested banner.
            runningAnimation.cancel();

            return;
        }

        trackRef.current?.animate(
            [{ transform: movingForward ? 'translateX(0)' : 'translateX(-100%)' }, { transform: trackTransform }],
            { duration: SLIDE_DURATION_MS, easing: 'ease-in-out' },
        );
    }, [bannerSliderState, movingForward, trackTransform]);

    useEffect(() => {
        if (paused || numItems < 2) {
            return;
        }

        const interval = setInterval(() => {
            dispatchBannerSliderStateChange({ type: 'NEXT', numItems });
        }, SLIDER_AUTOMATIC_SLIDE_INTERVAL);

        return () => clearInterval(interval);
    }, [numItems, paused]);

    const handleTouchChange = (event: TouchEvent<HTMLDivElement>) => {
        setTouching(
            Array.from(event.touches).some(
                (touch) => touch.target instanceof Node && event.currentTarget.contains(touch.target),
            ),
        );
    };

    const handleSwipe = (dir: 'PREV' | 'NEXT', eventType: string) => {
        if (isTextSelected()) {
            return;
        }

        suppressDragClick.current = eventType === 'mouseup';
        dispatchBannerSliderStateChange({ type: dir, numItems });
    };

    const moveToSlide = (slideToMoveTo: number, focusBanner: boolean) => {
        if (slideToMoveTo === bannerSliderState.sliderPosition) {
            if (focusBanner) {
                focusActiveBanner();
            }
            return;
        }

        focusAfterMove.current = focusBanner;
        dispatchBannerSliderStateChange({ type: 'MOVE_TO', slideToMoveTo });
    };

    const handlers = useSwipeable({
        onTouchStartOrOnMouseDown: () => {
            suppressDragClick.current = false;
        },
        onSwipedLeft: ({ event }) => handleSwipe('NEXT', event.type),
        onSwipedRight: ({ event }) => handleSwipe('PREV', event.type),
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
            onPointerEnter={(event) => {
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
                className="overflow-clip rounded-xl vl:hover:shadow-lg vl:motion-safe:transition-shadow vl:motion-safe:duration-300"
            >
                <div ref={trackRef} className="flex" style={{ transform: trackTransform }}>
                    {sliderItems.map((item, index) => {
                        const isActive = index === bannerSliderState.sliderPosition;

                        return (
                            <ExtendedNextLink
                                key={item.uuid}
                                preventRedirectOnTextSelection
                                aria-hidden={!isActive || undefined}
                                className="group no-underline! grid min-w-0 flex-[0_0_100%] select-none rounded-xl focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:-outline-offset-2"
                                data-focus-color="preserve"
                                draggable={false}
                                href={item.link}
                                skeletonType={
                                    item.routeName ? getPageTypeKey(item.routeName) : getSkeletonTypeFromLink(item.link)
                                }
                                style={{ order: getBannerOrderCSSProperty(index, bannerSliderState) }}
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
            </div>
            {numItems > 1 && (
                <div className="mt-1 flex flex-wrap items-center justify-center lg:gap-x-5">
                    {sliderItems.map((sliderItem, index) => (
                        <BannersDot
                            key={sliderItem.uuid}
                            index={index}
                            isActive={index === bannerSliderState.sliderPosition}
                            moveToSlide={moveToSlide}
                            sliderItem={sliderItem}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
