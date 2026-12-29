import { render } from '@testing-library/react';
import { NearestOpeningHours } from 'components/Blocks/OpeningHours/NearestOpeningHours';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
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

const morningAndAfternoon = [
    { openingTime: '07:00', closingTime: '11:00' },
    { openingTime: '13:00', closingTime: '17:00' },
];

const createOpeningHours = (
    dayOfWeek: number,
    openingHoursRangesOfDays: (typeof morningAndAfternoon)[],
): StoreOrPacketeryPoint['openingHours'] => ({
    status: TypeStoreOpeningStatusEnum.Closed,
    dayOfWeek,
    openingHoursOfDays: openingHoursRangesOfDays.map((openingHoursRanges, index) => ({
        date: `2026-07-${10 + index}T00:00:00+02:00`,
        dayOfWeek: ((dayOfWeek - 1 + index) % 7) + 1,
        openingHoursRanges,
    })),
});

describe('NearestOpeningHours', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test('shows the whole today during the break', () => {
        vi.setSystemTime('2026-07-10T12:00:00+02:00');
        const { container } = render(
            <NearestOpeningHours openingHours={createOpeningHours(5, [morningAndAfternoon, morningAndAfternoon])} />,
        );

        expect(container).toHaveTextContent('Today 7:00 - 11:00, 13:00 - 17:00');
    });

    test('shows tomorrow after the closing time in the timezone of the store', () => {
        vi.setSystemTime('2026-07-10T17:30:00+02:00');
        const { container } = render(
            <NearestOpeningHours
                openingHours={createOpeningHours(7, [
                    morningAndAfternoon,
                    [{ openingTime: '08:00', closingTime: '16:30' }],
                ])}
            />,
        );

        expect(container).toHaveTextContent('Tomorrow 8:00 - 16:30');
    });

    test('names the nearest open day when tomorrow is closed', () => {
        vi.setSystemTime('2026-07-10T18:00:00+02:00');
        const { container } = render(
            <NearestOpeningHours
                openingHours={createOpeningHours(6, [morningAndAfternoon, [], morningAndAfternoon])}
            />,
        );

        expect(container).toHaveTextContent('Monday 7:00 - 11:00, 13:00 - 17:00');
    });

    test('shows nothing when the store does not open in the following week', () => {
        vi.setSystemTime('2026-07-10T09:00:00+02:00');
        const { container } = render(<NearestOpeningHours openingHours={createOpeningHours(5, [[], [], []])} />);

        expect(container).toBeEmptyDOMElement();
    });
});
