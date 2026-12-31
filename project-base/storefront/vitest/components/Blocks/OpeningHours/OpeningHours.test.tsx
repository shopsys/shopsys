import { render, screen } from '@testing-library/react';
import { OpeningHours } from 'components/Blocks/OpeningHours/OpeningHours';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const testState = vi.hoisted(() => ({ locale: 'en' as 'cs' | 'en' }));

vi.mock('utils/i18n/useTranslationWrapper', async () => {
    const { translateFromLocales } = await import('vitest/helpers/translateFromLocales');

    return {
        default: () => ({
            lang: testState.locale,
            t: (key: string, parameters?: Record<string, unknown>) =>
                translateFromLocales(testState.locale, key, parameters),
        }),
    };
});

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ defaultLocale: testState.locale }),
}));

vi.mock('utils/formatting/useDisplayTimezone', () => ({
    useDisplayTimezone: () => 'Europe/Prague',
}));

type Ranges = StoreOrPacketeryPoint['openingHours']['openingHoursOfDays'][number]['openingHoursRanges'];

const wholeDay: Ranges = [{ openingTime: '08:00', closingTime: '18:00' }];

/** The given days start on Wednesday 2026-12-30 */
const createOpeningHours = (...rangesOfDays: Ranges[]): StoreOrPacketeryPoint['openingHours'] => ({
    status: TypeStoreOpeningStatusEnum.Open,
    dayOfWeek: 3,
    openingHoursOfDays: rangesOfDays.map((openingHoursRanges, index) => ({
        date: new Date(Date.UTC(2026, 11, 29 + index, 23)).toISOString(),
        dayOfWeek: ((2 + index) % 7) + 1,
        openingHoursRanges,
    })),
});

const week = createOpeningHours(...Array.from({ length: 7 }, () => wholeDay));

const getDayTexts = () => screen.getAllByRole('listitem').map((day) => day.firstElementChild?.textContent);
const getHighlightedDayTexts = (highlightClassName = 'bg-background-more') =>
    screen
        .getAllByRole('listitem')
        .filter((day) => day.classList.contains(highlightClassName))
        .map((day) => day.firstElementChild?.textContent);
const getColumnClassNames = (day: HTMLElement) =>
    [...day.children].slice(1).map((range) => (range.className.match(/col-(span|start)-\d/g) ?? []).sort().join(' '));

describe('OpeningHours', () => {
    beforeEach(() => {
        testState.locale = 'en';
    });

    test('names the seven days since today with their dates', () => {
        render(<OpeningHours openingHours={week} />);

        expect(getDayTexts()).toEqual([
            'Today 12/30',
            'Tomorrow 12/31',
            'Friday 1/1',
            'Saturday 1/2',
            'Sunday 1/3',
            'Monday 1/4',
            'Tuesday 1/5',
        ]);
    });

    test('writes the days and the times in Czech', () => {
        testState.locale = 'cs';
        render(<OpeningHours openingHours={week} />);

        expect(getDayTexts().slice(0, 3)).toEqual(['Dnes 30. 12.', 'Zítra 31. 12.', 'Pátek 1. 1.']);
        expect(screen.getAllByText('–')[0].parentElement).toHaveTextContent(/^8:00–18:00$/);
        expect(screen.getAllByRole('listitem')[0]).toHaveAccessibleName('Dnes 30. 12., Otevřeno 8:00 do 18:00');
    });

    test('highlights today', () => {
        render(<OpeningHours openingHours={week} />);

        expect(getHighlightedDayTexts()).toEqual(['Today 12/30']);
        expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('aria-current', 'date');
    });

    test('highlights the day by the white color on the grey background', () => {
        render(<OpeningHours isOnGreyBackground openingHours={week} />);

        expect(getHighlightedDayTexts('bg-background-default')).toEqual(['Today 12/30']);
        expect(getHighlightedDayTexts()).toEqual([]);
    });

    test('highlights the day of the pickup instead of today', () => {
        render(<OpeningHours openingHours={week} pickupDate={new Date('2027-01-01T00:00:00+01:00')} />);

        expect(getHighlightedDayTexts()).toEqual(['Friday 1/1']);
        expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('aria-current', 'date');
        expect(screen.getAllByRole('listitem')[2]).toHaveAccessibleName(/^Pickup day/);
    });

    test.each([
        ['is not known', null],
        ['is after the displayed days', new Date('2027-01-08T00:00:00+01:00')],
    ])('highlights no day when the date of the pickup %s', (_, pickupDate) => {
        render(<OpeningHours openingHours={week} pickupDate={pickupDate} />);

        expect(getHighlightedDayTexts()).toEqual([]);
    });

    test.each([
        ['only in the morning', [['08:00', '11:00']], ['col-start-2']],
        ['only in the afternoon', [['13:00', '18:00']], ['col-start-3']],
        ['over noon', [['08:00', '18:00']], ['col-span-2 col-start-2']],
        [
            'with a break',
            [
                ['08:00', '11:00'],
                ['13:00', '18:00'],
            ],
            ['col-start-2', 'col-start-3'],
        ],
        [
            'with two breaks',
            [
                ['08:00', '10:00'],
                ['11:00', '13:00'],
                ['15:00', '18:00'],
            ],
            ['col-start-2', 'col-start-3', 'col-start-2'],
        ],
    ])('places the times of a day open %s to the columns', (_, times, expectedColumns) => {
        const ranges = times.map(([openingTime, closingTime]) => ({ openingTime, closingTime }));
        render(<OpeningHours openingHours={createOpeningHours(ranges)} />);

        expect(getColumnClassNames(screen.getByRole('listitem'))).toEqual(expectedColumns);
    });

    test('says that the store is closed over both columns', () => {
        render(<OpeningHours openingHours={createOpeningHours([])} />);
        const closedDay = screen.getByRole('listitem');

        expect(closedDay).toHaveAccessibleName('Today 12/30, Closed');
        expect(getColumnClassNames(closedDay)).toEqual(['col-span-2 col-start-2']);
    });

    test('renders nothing without any days', () => {
        const { container } = render(<OpeningHours openingHours={createOpeningHours()} />);

        expect(container).toBeEmptyDOMElement();
    });

    test('keeps the exception days of a Packeta point', () => {
        const exceptionDays = [
            { from: '2027-01-01', to: '2027-01-02', times: [] },
            { from: '2027-01-04', to: null, times: [{ open: '09:00', close: '12:00' }] },
        ];
        const { container } = render(<OpeningHours openingHours={{ ...week, exceptionDays }} />);

        const [closedDays, shortenedDay] = container.querySelectorAll('p');
        expect(closedDays).toHaveTextContent(/2027 - .*2027 Closed/);
        expect(shortenedDay).toHaveTextContent('9 AM–12 PM');
        expect(screen.getByRole('listitem', { name: /1\/1,/ })).toHaveAccessibleName(/Closed$/);
        expect(screen.getByRole('listitem', { name: /1\/4,/ })).toHaveAccessibleName(/9 AM to 12 PM$/);
    });
});
