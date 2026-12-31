import { render } from '@testing-library/react';
import { OpeningStatusRow } from 'components/Blocks/OpeningHours/OpeningStatusRow';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import type { ComponentProps } from 'react';
import { renderToString } from 'react-dom/server';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ lang: 'cs', t: (key: string) => key }),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ defaultLocale: 'cs' }),
}));

vi.mock('utils/formatting/useDisplayTimezone', () => ({
    useDisplayTimezone: () => 'Europe/Prague',
}));

vi.mock('components/Blocks/OpeningHours/OpeningStatus', () => ({
    OpeningStatus: () => <span>[status]</span>,
}));

const morningAndAfternoon = [
    { openingTime: '07:00', closingTime: '11:00' },
    { openingTime: '13:00', closingTime: '17:00' },
];
const morning = [{ openingTime: '08:00', closingTime: '10:30' }];

/** The given days start on Friday 2026-07-10 */
const createOpeningHours = (
    ...openingHoursRangesOfDays: (typeof morningAndAfternoon)[]
): StoreOrPacketeryPoint['openingHours'] => ({
    status: TypeStoreOpeningStatusEnum.Closed,
    dayOfWeek: 5,
    openingHoursOfDays: openingHoursRangesOfDays.map((openingHoursRanges, index) => ({
        date: `2026-07-${10 + index}T00:00:00+02:00`,
        dayOfWeek: ((4 + index) % 7) + 1,
        openingHoursRanges,
    })),
});

const getVisibleText = (props: ComponentProps<typeof OpeningStatusRow>): string => {
    const { container } = render(<OpeningStatusRow {...props} />);
    container.querySelectorAll('.sr-only').forEach((textForScreenReaders) => textForScreenReaders.remove());

    return container.textContent;
};

describe('OpeningStatusRow', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime('2026-07-10T12:00:00+02:00');
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test.each([
        ['06:30', 'Today 7:00–11:00, 13:00–17:00'],
        ['10:59', 'Today 7:00–11:00, 13:00–17:00'],
        ['11:00', 'Today 13:00–17:00'],
        ['12:30', 'Today 13:00–17:00'],
        ['16:59', 'Today 13:00–17:00'],
    ])('shows the status with the opening hours of today that are not over at %s', (time, expectedText) => {
        vi.setSystemTime(`2026-07-10T${time}:00+02:00`);

        expect(getVisibleText({ openingHours: createOpeningHours(morningAndAfternoon, morning) })).toBe(
            `[status]${expectedText}`,
        );
    });

    test('leaves the opening hours to the browser, because the server renders at another time', () => {
        const html = renderToString(<OpeningStatusRow openingHours={createOpeningHours(morningAndAfternoon)} />);

        expect(html).toContain('[status]');
        expect(html).not.toContain('Today');
    });

    test('shows the next open day after the last closing time', () => {
        vi.setSystemTime('2026-07-10T17:30:00+02:00');

        expect(getVisibleText({ openingHours: createOpeningHours(morningAndAfternoon, morning) })).toBe(
            '[status]Tomorrow 8:00–10:30',
        );
        expect(getVisibleText({ openingHours: createOpeningHours(morningAndAfternoon, [], [], morning) })).toBe(
            '[status]Monday 8:00–10:30',
        );
    });

    test('does not show the next day while an older response still says that the store is open', () => {
        vi.setSystemTime('2026-07-10T17:01:00+02:00');
        const openingHours = {
            ...createOpeningHours(morningAndAfternoon, morning),
            status: TypeStoreOpeningStatusEnum.ClosedSoon,
        };

        expect(getVisibleText({ openingHours })).toBe('[status]');
    });

    test('does not show the hours of the previous day as today on a page left open overnight', () => {
        vi.setSystemTime('2026-07-11T08:00:00+02:00');

        expect(getVisibleText({ openingHours: createOpeningHours(morningAndAfternoon, []) })).toBe('[status]');
    });

    test('shows only the status when the store does not open in the following week', () => {
        expect(getVisibleText({ openingHours: createOpeningHours([], [], []) })).toBe('[status]');
    });

    test('has a separate text for screen readers', () => {
        const { container } = render(<OpeningStatusRow openingHours={createOpeningHours(morningAndAfternoon)} />);

        expect(container.querySelector('.sr-only')).toHaveTextContent('13:00 to 17:00');
    });

    test('shows the status when the pickup is today', () => {
        const pickupDate = new Date('2026-07-10T00:00:00+02:00');

        expect(getVisibleText({ openingHours: createOpeningHours(morningAndAfternoon), pickupDate })).toBe(
            '[status]Today 13:00–17:00',
        );
    });

    test('shows only the opening hours of another day of the pickup', () => {
        const openingHours = createOpeningHours(morningAndAfternoon, morning);

        expect(getVisibleText({ openingHours, pickupDate: new Date('2026-07-11T00:00:00+02:00') })).toBe(
            'Tomorrow 8:00–10:30',
        );
    });

    test('shows the regular opening hours of a pickup after the following week', () => {
        const openingHours = createOpeningHours(morningAndAfternoon, morning);

        expect(getVisibleText({ openingHours, pickupDate: new Date('2026-07-18T00:00:00+02:00') })).toBe(
            'Saturday 8:00–10:30',
        );
    });

    test('shows only the fallback when the date of the pickup is not known', () => {
        const openingHours = createOpeningHours(morningAndAfternoon);

        expect(getVisibleText({ openingHours, pickupDate: null })).toBe('');
        expect(getVisibleText({ openingHours, pickupDate: null, fallback: 'Opening hours' })).toBe('Opening hours');
    });

    test('shows no status of a Packeta point, which is not known', () => {
        const openingHours = { ...createOpeningHours(morningAndAfternoon), exceptionDays: [] };

        expect(getVisibleText({ openingHours })).toBe('Today 13:00–17:00');
    });

    test('shows the opening hours of an exception day of a Packeta point instead of the regular ones', () => {
        const openingHours = {
            ...createOpeningHours(morningAndAfternoon, morning, morning),
            exceptionDays: [
                { from: '2026-07-10T00:00:00', to: null, times: [{ open: '09:00', close: '15:00' }] },
                { from: '2026-07-11T00:00:00', to: null, times: [{ open: '09:00', close: '12:00' }] },
                { from: '2026-07-12T00:00:00', to: '2026-07-13T00:00:00', times: [] },
            ],
        };

        expect(getVisibleText({ openingHours, pickupDate: new Date('2026-07-10T00:00:00+02:00') })).toBe(
            'Today 9:00–15:00',
        );
        expect(getVisibleText({ openingHours, pickupDate: new Date('2026-07-11T00:00:00+02:00') })).toBe(
            'Tomorrow 9:00–12:00',
        );
        expect(getVisibleText({ openingHours, pickupDate: new Date('2026-07-12T00:00:00+02:00') })).toBe('');
    });

    test('skips today when a Packeta point is closed by an exception day', () => {
        const openingHours = {
            ...createOpeningHours(morningAndAfternoon, morning),
            exceptionDays: [{ from: '2026-07-10T00:00:00', to: null, times: [] }],
        };

        expect(getVisibleText({ openingHours, pickupDate: new Date('2026-07-10T00:00:00+02:00') })).toBe(
            'Tomorrow 8:00–10:30',
        );
    });
});
