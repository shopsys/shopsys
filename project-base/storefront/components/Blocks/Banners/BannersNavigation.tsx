import { HorizontalScrollHint } from 'components/Basic/HorizontalScrollHint/HorizontalScrollHint';
import { MediaCarouselPagination } from 'components/Basic/MediaCarousel/MediaCarouselPagination';
import { TypeSliderItemFragment } from 'graphql/requests/sliderItems/fragments/SliderItemFragment.generated';
import { type FocusEvent, useEffect, useRef } from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type BannersNavigationProps = {
    activeIndex: number;
    isRotating: boolean;
    sliderItems: TypeSliderItemFragment[];
    onMove: (direction: 1 | -1) => void;
    onSelect: (index: number, focusBanner: boolean) => void;
};

// Scrolls only the names; scrollIntoView() would also scroll the page to the banners on every rotation.
const centerNameInList = (name: HTMLElement) => {
    const nameList = name.parentElement!;
    nameList.scrollLeft = name.offsetLeft - (nameList.clientWidth - name.clientWidth) / 2;
};

const handleNameFocus = (event: FocusEvent<HTMLButtonElement>) => {
    // A name focused by a mouse press must stay under the pointer, otherwise the click would miss it.
    if (event.currentTarget.matches(':focus-visible')) {
        centerNameInList(event.currentTarget);
    }
};

export const BannersNavigation: FC<BannersNavigationProps> = ({
    activeIndex,
    isRotating,
    sliderItems,
    onMove,
    onSelect,
}) => {
    const { t } = useTranslation();
    const activeNameRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const activeName = activeNameRef.current;

        if (!activeName) {
            return;
        }

        // The observer also reports the initial size, so it centers the name after every change of the active banner.
        const resizeObserver = new ResizeObserver(() => centerNameInList(activeName));
        resizeObserver.observe(activeName.parentElement!);

        return () => resizeObserver.disconnect();
    }, [activeIndex]);

    const renderName = (sliderItem: TypeSliderItemFragment, index: number) => {
        const isActive = index === activeIndex;

        return (
            <button
                key={sliderItem.uuid}
                ref={isActive ? activeNameRef : undefined}
                aria-current={isActive || undefined}
                aria-label={t('Go to slide {{ slideName }}', { slideName: sliderItem.name })}
                className={twJoin(
                    'hover:text-text-accent relative flex min-h-11 max-w-64 shrink-0 cursor-pointer items-center justify-center rounded-sm p-2 text-sm font-medium',
                    isActive && 'text-text-accent',
                )}
                type="button"
                onClick={(event) => onSelect(index, event.detail === 0)}
                onFocus={handleNameFocus}
            >
                <span className="line-clamp-2 wrap-anywhere">{sliderItem.name}</span>
                {isActive && (
                    <span aria-hidden="true" className="bg-text-accent absolute bottom-0 h-0.5 w-6 rounded-full" />
                )}
            </button>
        );
    };

    return (
        <div className="mt-1">
            <div className="relative flex h-11 items-center justify-center lg:hidden">
                <button
                    aria-label={t('Previous banner')}
                    className="absolute inset-y-0 right-1/2 w-18 cursor-pointer rounded-l-md"
                    type="button"
                    onClick={() => onMove(-1)}
                />
                <button
                    aria-label={t('Next banner')}
                    className="absolute inset-y-0 left-1/2 w-18 cursor-pointer rounded-r-md"
                    type="button"
                    onClick={() => onMove(1)}
                />
                <div className="pointer-events-none relative">
                    <MediaCarouselPagination
                        itemCount={sliderItems.length}
                        selectedIndex={activeIndex}
                        variant="prominent"
                    />
                </div>
                <span aria-atomic="true" aria-live={isRotating ? 'off' : 'polite'} className="sr-only">
                    {t('{{ slideName }}, slide {{ current }} of {{ total }}', {
                        slideName: sliderItems[activeIndex].name,
                        current: activeIndex + 1,
                        total: sliderItems.length,
                    })}
                </span>
            </div>

            <div className="hidden lg:block">
                <HorizontalScrollHint
                    render={(scrollContainerRef) => (
                        <div
                            ref={scrollContainerRef}
                            className="hide-scrollbar flex justify-center-safe gap-x-5 overflow-x-auto overscroll-x-contain motion-safe:scroll-smooth"
                        >
                            {sliderItems.map(renderName)}
                        </div>
                    )}
                />
            </div>
        </div>
    );
};
