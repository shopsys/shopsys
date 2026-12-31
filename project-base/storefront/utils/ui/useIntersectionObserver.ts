import { RefObject, useEffect, useRef, useState } from 'react';

type UseIntersectionObserverOptions = {
    ref?: RefObject<HTMLElement | null>;
    enabled?: boolean;
    defaultIsIntersecting?: boolean;
    rootMargin?: string;
    // keeps the first intersection and stops observing, e.g. to load content only once it is about to be seen
    observeOnce?: boolean;
};

export function useIntersectionObserver(options: UseIntersectionObserverOptions = {}) {
    const {
        ref: externalRef,
        enabled = true,
        defaultIsIntersecting = false,
        rootMargin,
        observeOnce = false,
    } = options;

    const internalRef = useRef<HTMLDivElement | null>(null);
    const [isIntersecting, setIsIntersecting] = useState(defaultIsIntersecting);

    const targetRef = externalRef ?? internalRef;

    useEffect(() => {
        if (!enabled || !targetRef.current) {
            setIsIntersecting(false);
            return undefined;
        }

        const handleIntersection: IntersectionObserverCallback = ([entry], observer) => {
            setIsIntersecting(entry.isIntersecting);

            if (observeOnce && entry.isIntersecting) {
                observer.disconnect();
            }
        };

        const observer = new IntersectionObserver(handleIntersection, { rootMargin });

        observer.observe(targetRef.current);

        return () => observer.disconnect();
    }, [enabled, targetRef, rootMargin, observeOnce]);

    return { ref: internalRef, isIntersecting };
}
