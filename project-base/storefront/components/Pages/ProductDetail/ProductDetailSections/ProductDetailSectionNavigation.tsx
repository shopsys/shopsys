import { HorizontalScrollHint } from 'components/Basic/HorizontalScrollHint/HorizontalScrollHint';
import { Tag } from 'components/Basic/Tag/Tag';
import { Webline } from 'components/Layout/Webline/Webline';
import { TIDs } from 'cypress/tids';
import { TypeMainVariantDetailFragment } from 'graphql/requests/products/fragments/MainVariantDetailFragment.generated';
import { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';
import { type RefObject, useEffect, useRef, useState } from 'react';
import { twMergeCustom } from 'utils/twMerge';
import { useMediaMin } from 'utils/ui/useMediaMin';
import { ProductDetailStickyAction } from './ProductDetailStickyAction';

const STICKY_NAVIGATION_OFFSET_PROPERTY = '--sticky-navigation-offset';
const STICKY_ACTION_BOUNDARY_HYSTERESIS = 80;

type SectionButton = {
    id: string;
    label: string;
};

type ProductDetailSectionNavigationProps = {
    sections: SectionButton[];
    onSectionClick: (sectionId: string) => void;
    activeSection: string | null;
    product?: TypeProductDetailFragment | TypeMainVariantDetailFragment;
    purchaseActionRef?: RefObject<HTMLElement | null>;
    stickyActionBoundaryRef: RefObject<HTMLElement | null>;
};

/**
 * The floating action rests above the mobile bottom navigation, so content below its bottom edge is covered.
 */
const getFloatingActionBottomOffset = (floatingActionElement: HTMLElement | null) =>
    floatingActionElement ? Number.parseFloat(window.getComputedStyle(floatingActionElement).bottom) || 0 : 0;

/**
 * The end of the page cannot be scrolled any higher, so the floating action would cover it for good.
 */
const getPageEndBoundaryTop = (floatingActionElement: HTMLElement | null) => {
    const pageBottom = document.documentElement.scrollHeight - window.scrollY;
    const floatingActionHeight = floatingActionElement?.offsetHeight ?? 0;

    return pageBottom - getFloatingActionBottomOffset(floatingActionElement) - floatingActionHeight;
};

/**
 * Once the boundary was passed, it must move further away before the floating action returns, so it does not flicker.
 */
const getIsBeforeStickyActionBoundary = (
    stickyActionBoundaryTop: number,
    visibleAreaBottom: number,
    wasBeforeStickyActionBoundary: boolean,
) => {
    const boundaryHysteresis = wasBeforeStickyActionBoundary ? 0 : STICKY_ACTION_BOUNDARY_HYSTERESIS;

    return stickyActionBoundaryTop > visibleAreaBottom + boundaryHysteresis;
};

export const ProductDetailSectionNavigation: FC<ProductDetailSectionNavigationProps> = ({
    sections,
    onSectionClick,
    activeSection,
    product,
    purchaseActionRef,
    stickyActionBoundaryRef,
}) => {
    const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
    const navigationRef = useRef<HTMLDivElement>(null);
    const sentinelRef = useRef<HTMLDivElement>(null);
    const floatingActionRef = useRef<HTMLDivElement>(null);
    const [isNavigationSticky, setIsNavigationSticky] = useState(false);
    const [isPurchaseActionScrolledPast, setIsPurchaseActionScrolledPast] = useState(false);
    const [isBeforeStickyActionBoundary, setIsBeforeStickyActionBoundary] = useState(true);
    const isDesktop = useMediaMin('vl');
    const hasSections = sections.length > 0;
    const isSectionNavigationVisible = sections.length > 1;
    // The desktop sticky action belongs to the section navigation, so a product without sections has none.
    const hasDesktopStickyAction = product?.__typename === 'RegularProduct' && hasSections;

    useEffect(() => {
        let animationFrameId: number | null = null;

        const updateStickyState = () => {
            if (animationFrameId !== null) {
                return;
            }

            animationFrameId = window.requestAnimationFrame(() => {
                const navigationElement = navigationRef.current;
                const sentinelElement = sentinelRef.current;
                const purchaseActionElement = purchaseActionRef?.current;
                const stickyActionBoundaryElement = stickyActionBoundaryRef.current;
                const visibleAreaBottom = window.innerHeight - getFloatingActionBottomOffset(floatingActionRef.current);
                let isSticky = false;

                if (navigationElement && sentinelElement) {
                    const stickyOffset =
                        Number.parseFloat(
                            window
                                .getComputedStyle(navigationElement)
                                .getPropertyValue(STICKY_NAVIGATION_OFFSET_PROPERTY),
                        ) || 0;
                    isSticky = sentinelElement.getBoundingClientRect().top <= stickyOffset;
                    setIsNavigationSticky(isSticky);
                }

                if (purchaseActionElement) {
                    // While the buy box action is still below, the customer reaches it by scrolling, so the floating one would only duplicate it.
                    setIsPurchaseActionScrolledPast(purchaseActionElement.getBoundingClientRect().top < 0);
                } else {
                    // Without a buy box action to follow (a main variant is bought in its variant list, which ends where the sections start), offer the floating one once the navigation sticks.
                    setIsPurchaseActionScrolledPast(isSticky);
                }

                if (stickyActionBoundaryElement) {
                    // Without sections their end lies right under the buy box, so the floating action stays until the end of the page.
                    const stickyActionBoundaryTop = hasSections
                        ? stickyActionBoundaryElement.getBoundingClientRect().top
                        : getPageEndBoundaryTop(floatingActionRef.current);

                    setIsBeforeStickyActionBoundary((wasBeforeStickyActionBoundary) =>
                        getIsBeforeStickyActionBoundary(
                            stickyActionBoundaryTop,
                            visibleAreaBottom,
                            wasBeforeStickyActionBoundary,
                        ),
                    );
                }

                animationFrameId = null;
            });
        };

        updateStickyState();
        window.addEventListener('resize', updateStickyState);
        window.addEventListener('scroll', updateStickyState, { passive: true });
        const stickyOffsetObserver = new MutationObserver(updateStickyState);
        stickyOffsetObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });

        return () => {
            window.removeEventListener('resize', updateStickyState);
            window.removeEventListener('scroll', updateStickyState);
            stickyOffsetObserver.disconnect();

            if (animationFrameId !== null) {
                window.cancelAnimationFrame(animationFrameId);
            }
        };
    }, [hasSections, isDesktop, purchaseActionRef, stickyActionBoundaryRef]);

    useEffect(() => {
        const button = activeSection ? buttonRefs.current.get(activeSection) : null;
        const container = button?.parentElement;

        if (button && container) {
            const scrollLeft = button.offsetLeft - container.clientWidth / 2 + button.clientWidth / 2;
            container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
        }
    }, [activeSection]);

    return (
        <>
            <div aria-hidden="true" className="h-0" ref={sentinelRef} />
            <div
                className={twMergeCustom(
                    'z-menu bg-background-default sticky top-(--sticky-navigation-offset,0px) transition-[top,box-shadow] duration-200',
                    isNavigationSticky && 'shadow-md',
                    !isSectionNavigationVisible && 'h-0',
                )}
                ref={navigationRef}
            >
                <Webline
                    className={twMergeCustom(
                        'flex items-center gap-6 py-4',
                        !isSectionNavigationVisible &&
                            'bg-background-default absolute inset-x-0 top-0 justify-end shadow-md',
                        !isSectionNavigationVisible &&
                            (!hasDesktopStickyAction || !isDesktop || !isNavigationSticky) &&
                            'hidden',
                    )}
                >
                    {isSectionNavigationVisible && (
                        <nav className="min-w-0 flex-1" data-tid={TIDs.product_detail_section_navigation}>
                            <HorizontalScrollHint
                                render={(scrollContainerRef) => (
                                    <div ref={scrollContainerRef} className="flex gap-3 overflow-x-auto">
                                        {sections.map((section) => (
                                            <Tag
                                                key={section.id}
                                                buttonRef={(el) => {
                                                    if (el) {
                                                        buttonRefs.current.set(section.id, el);
                                                    } else {
                                                        buttonRefs.current.delete(section.id);
                                                    }
                                                }}
                                                isActive={activeSection === section.id}
                                                onClick={() => onSectionClick(section.id)}
                                                className="shrink-0"
                                            >
                                                {section.label}
                                            </Tag>
                                        ))}
                                    </div>
                                )}
                            />
                        </nav>
                    )}

                    {hasDesktopStickyAction && isDesktop && (
                        <ProductDetailStickyAction
                            isVisible={isNavigationSticky}
                            placement="inline"
                            product={product}
                        />
                    )}
                </Webline>
            </div>

            {product && isDesktop === false && (
                <ProductDetailStickyAction
                    isVisible={isPurchaseActionScrolledPast && isBeforeStickyActionBoundary}
                    placement="floating"
                    product={product}
                    ref={floatingActionRef}
                />
            )}
        </>
    );
};
