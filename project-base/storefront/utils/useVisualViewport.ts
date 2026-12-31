import { useEffect, useState } from 'react';

type VisualViewportPosition = { height: number; offsetTop: number };

/**
 * Returns the part of the screen not covered by the on-screen keyboard, which the dynamic viewport units ignore.
 * It is null when the browser does not tell it or when the visitor has zoomed the page.
 */
export const useVisualViewport = (isEnabled: boolean): VisualViewportPosition | null => {
    const [position, setPosition] = useState<VisualViewportPosition | null>(null);

    useEffect(() => {
        const { visualViewport } = window;

        if (!isEnabled || !visualViewport) {
            return undefined;
        }

        const updatePosition = () => {
            const { height, offsetTop, scale } = visualViewport;

            setPosition(scale === 1 ? { height, offsetTop } : null);
        };

        updatePosition();
        visualViewport.addEventListener('resize', updatePosition);
        visualViewport.addEventListener('scroll', updatePosition);

        return () => {
            visualViewport.removeEventListener('resize', updatePosition);
            visualViewport.removeEventListener('scroll', updatePosition);
        };
    }, [isEnabled]);

    return position;
};
