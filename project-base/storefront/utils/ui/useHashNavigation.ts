import { RefObject, useEffect, useEffectEvent, useRef, useState } from 'react';

type SectionRef = {
    id: string;
    ref: RefObject<HTMLElement | null>;
};

type UseHashNavigationReturn = {
    scrollToSection: (sectionId: string) => void;
    activeSection: string | null;
};

const SCROLL_INTERRUPTING_EVENTS = ['wheel', 'touchmove', 'keydown', 'pointerdown'];

const getPositionOnPage = (element: HTMLElement): number => element.getBoundingClientRect().top + window.scrollY;

const focusSectionHeading = (sectionElement: HTMLElement) => {
    const headingElement = sectionElement.querySelector<HTMLElement>('h2[tabindex="-1"]');

    (headingElement ?? sectionElement).focus({ preventScroll: true });
};

export const useHashNavigation = (sections: SectionRef[]): UseHashNavigationReturn => {
    const [activeSection, setActiveSection] = useState<string | null>(null);
    const isUserScrollingRef = useRef(true);
    const scrollControllerRef = useRef<AbortController | null>(null);

    const updateHash = (sectionId: string | null) => {
        const url = new URL(window.location.href);
        url.hash = sectionId ?? '';
        window.history.replaceState(null, '', url);
    };

    // images without known dimensions may load during the scroll or after it and move the section, so the scroll is
    // repeated when the height of the page changes, until the user takes over
    const scrollToElement = (element: HTMLElement, options: ScrollIntoViewOptions) => {
        scrollControllerRef.current?.abort();

        const scrollController = new AbortController();
        const { signal } = scrollController;
        scrollControllerRef.current = scrollController;

        let targetPosition = getPositionOnPage(element);
        element.scrollIntoView(options);

        const followMovedElement = () => {
            const position = getPositionOnPage(element);

            if (Math.abs(position - targetPosition) >= 1) {
                targetPosition = position;
                element.scrollIntoView(options);
            }
        };

        const pageHeightObserver = new ResizeObserver(followMovedElement);
        pageHeightObserver.observe(document.body);
        signal.addEventListener('abort', () => pageHeightObserver.disconnect());

        for (const event of SCROLL_INTERRUPTING_EVENTS) {
            window.addEventListener(event, () => scrollController.abort(), { passive: true, signal });
        }
    };

    const scrollToSection = (sectionId: string) => {
        const section = sections.find((s) => s.id === sectionId);

        if (section?.ref.current) {
            // Disable scroll detection during programmatic scroll
            isUserScrollingRef.current = false;

            setActiveSection(sectionId);
            updateHash(sectionId);
            scrollToElement(section.ref.current, { behavior: 'smooth' });
            focusSectionHeading(section.ref.current);
        }
    };

    const onSectionAnchorClick = useEffectEvent((event: MouseEvent) => {
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            !(event.target instanceof Element)
        ) {
            return;
        }

        const anchor = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
        const sectionId = anchor?.hash.slice(1);

        if (!sectionId || !sections.some((section) => section.id === sectionId)) {
            return;
        }

        // Prevent native fragment scrolling from racing with the scroll-based section detection.
        event.preventDefault();
        scrollToSection(sectionId);
    });

    useEffect(() => {
        document.addEventListener('click', onSectionAnchorClick);

        return () => document.removeEventListener('click', onSectionAnchorClick);
    }, []);

    useEffect(() => () => scrollControllerRef.current?.abort(), []);

    // Handle initial hash and same-page anchor navigation
    useEffect(() => {
        let animationFrameId: number | null = null;

        const scrollToCurrentHash = () => {
            const hash = window.location.hash.slice(1);

            if (!hash) {
                return;
            }

            const section = sections.find(({ id }) => id === hash);

            if (!section?.ref.current) {
                return;
            }

            setActiveSection(hash);
            isUserScrollingRef.current = false;

            if (animationFrameId !== null) {
                window.cancelAnimationFrame(animationFrameId);
            }

            animationFrameId = window.requestAnimationFrame(() => {
                if (section.ref.current) {
                    scrollToElement(section.ref.current, { block: 'start' });
                    focusSectionHeading(section.ref.current);
                }
                animationFrameId = null;
            });
        };

        scrollToCurrentHash();
        window.addEventListener('hashchange', scrollToCurrentHash);

        return () => {
            window.removeEventListener('hashchange', scrollToCurrentHash);

            if (animationFrameId !== null) {
                window.cancelAnimationFrame(animationFrameId);
            }
        };
    }, []);

    // Detect user scroll (wheel/touch) to re-enable scroll detection
    useEffect(() => {
        const enableScrollDetection = () => {
            isUserScrollingRef.current = true;
        };

        window.addEventListener('wheel', enableScrollDetection, { passive: true });
        window.addEventListener('touchmove', enableScrollDetection, { passive: true });

        return () => {
            window.removeEventListener('wheel', enableScrollDetection);
            window.removeEventListener('touchmove', enableScrollDetection);
        };
    }, []);

    // Scroll-based section detection - only when user is scrolling
    const onScroll = useEffectEvent(() => {
        if (!isUserScrollingRef.current) {
            return;
        }

        let active: string | null = null;

        for (const section of sections) {
            const sectionElement = section.ref.current;
            const rect = sectionElement?.getBoundingClientRect();
            const scrollOffset = sectionElement
                ? Number.parseFloat(window.getComputedStyle(sectionElement).scrollMarginTop) || 0
                : 0;

            if (rect && rect.top <= scrollOffset) {
                active = section.id;
            }
        }

        setActiveSection((current) => {
            if (active !== current) {
                updateHash(active);
                return active;
            }
            return current;
        });
    });

    useEffect(() => {
        let rafId: number | null = null;

        const throttledOnScroll = () => {
            if (rafId !== null) {
                return;
            }
            rafId = requestAnimationFrame(() => {
                onScroll();
                rafId = null;
            });
        };

        window.addEventListener('scroll', throttledOnScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', throttledOnScroll);
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
            }
        };
    }, []);

    return {
        scrollToSection,
        activeSection,
    };
};
