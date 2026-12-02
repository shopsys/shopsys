import { bannersReducer, getBannerOrderCSSProperty } from 'components/Blocks/Banners/bannersUtils';
import { describe, expect, test } from 'vitest';

describe('banner pagination', () => {
    test.each([
        [0, 3, 0, 1],
        [3, 0, 1, 0],
    ])('places only slides %i and %i next to each other when jumping', (from, to, outgoing, incoming) => {
        const state = bannersReducer(
            { sliderPosition: from, previousPosition: from, slideDirection: 'NEXT' },
            { type: 'MOVE_TO', slideToMoveTo: to },
        );

        expect(getBannerOrderCSSProperty(from, state)).toBe(outgoing);
        expect(getBannerOrderCSSProperty(to, state)).toBe(incoming);
        expect(getBannerOrderCSSProperty(1, state)).toBeGreaterThan(1);
    });

    test.each([
        ['NEXT', 3, 0, 0, 1],
        ['PREV', 0, 3, 1, 0],
    ] as const)('keeps the %s direction when wrapping from %i to %i', (type, from, to, outgoing, incoming) => {
        const state = bannersReducer(
            { sliderPosition: from, previousPosition: from, slideDirection: type },
            { type, numItems: 4 },
        );

        expect(state.sliderPosition).toBe(to);
        expect(getBannerOrderCSSProperty(from, state)).toBe(outgoing);
        expect(getBannerOrderCSSProperty(to, state)).toBe(incoming);
    });
});
