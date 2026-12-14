import { formatContrastRatio, getContrastLevel, getContrastRatio } from 'components/Pages/Styleguide/colorContrast';
import { describe, expect, test } from 'vitest';

describe('colorContrast', () => {
    test('black on white has the highest contrast in either order', () => {
        expect(getContrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21);
        expect(getContrastRatio([255, 255, 255], [0, 0, 0])).toBeCloseTo(21);
    });

    test('the same color has no contrast', () => {
        expect(getContrastRatio([120, 60, 200], [120, 60, 200])).toBe(1);
    });

    test('matches the WCAG reference value of a mid grey on white', () => {
        // #767676 is the lightest grey that reaches AA on white
        expect(getContrastRatio([118, 118, 118], [255, 255, 255])).toBeCloseTo(4.54, 2);
    });

    test('names the level a ratio reaches for normal text', () => {
        expect(getContrastLevel(7)).toBe('AAA');
        expect(getContrastLevel(4.5)).toBe('AA');
        expect(getContrastLevel(4.49)).toBe('below AA');
    });

    test('shows a ratio just below a level as lower than the level', () => {
        expect(formatContrastRatio(6.998)).toBe('6.99:1');
        expect(formatContrastRatio(7)).toBe('7.00:1');
    });
});
