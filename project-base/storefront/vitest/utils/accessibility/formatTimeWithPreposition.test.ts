import { formatTimeWithPreposition } from 'utils/accessibility/formatTimeWithPreposition';
import { describe, expect, test } from 'vitest';

describe('formatTimeWithPreposition', () => {
    test('uses the longer Czech preposition before the hours that are hard to pronounce with the short one', () => {
        const hoursWithLongPreposition = Array.from({ length: 24 }, (_, hours) => hours).filter((hours) =>
            formatTimeWithPreposition(`${String(hours).padStart(2, '0')}:00`, 'cs').startsWith('ve '),
        );

        expect(hoursWithLongPreposition).toEqual([2, 3, 4, 12, 13, 14, 20, 21, 22, 23]);
    });

    test.each([
        ['cs', '09:00', 'v 9:00'],
        ['cs', '13:30', 've 13:30'],
        ['sk', '13:00', 'o 13:00'],
        ['en', '13:00', 'at 1 PM'],
    ])('formats the time in %s', (locale, time, expectedText) => {
        expect(formatTimeWithPreposition(time, locale)).toBe(expectedText);
    });
});
