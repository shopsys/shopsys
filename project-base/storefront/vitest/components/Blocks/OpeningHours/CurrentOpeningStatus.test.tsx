import { render } from '@testing-library/react';
import { CurrentOpeningStatus } from 'components/Blocks/OpeningHours/CurrentOpeningStatus';
import { TypeOpeningHoursFragment } from 'graphql/requests/stores/fragments/OpeningHoursFragment.generated';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const testState = vi.hoisted(() => ({ locale: 'cs' as 'cs' | 'en' }));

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

vi.mock('next/router', () => ({ useRouter: () => ({}) }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ defaultLocale: testState.locale }),
}));

vi.mock('utils/formatting/useDisplayTimezone', () => ({
    useDisplayTimezone: () => 'Europe/Prague',
}));

const { Open, ClosedSoon, OpenSoon, Closed } = TypeStoreOpeningStatusEnum;

const morningAndAfternoon = [
    { openingTime: '08:00', closingTime: '11:00' },
    { openingTime: '13:00', closingTime: '18:00' },
];
const morning = [{ openingTime: '09:00', closingTime: '11:00' }];

/** The given days start on Wednesday 2026-12-30 */
const createOpeningHours = (
    status: TypeStoreOpeningStatusEnum,
    rangesOfDays: readonly (readonly (typeof morningAndAfternoon)[number][])[],
): TypeOpeningHoursFragment => ({
    status,
    dayOfWeek: 3,
    openingHoursOfDays: rangesOfDays.map((openingHoursRanges, index) => ({
        __typename: 'OpeningHoursOfDay',
        date: new Date(Date.UTC(2026, 11, 29 + index, 23)).toISOString(),
        dayOfWeek: ((2 + index) % 7) + 1,
        openingHoursRanges: openingHoursRanges.map((range) => ({ __typename: 'OpeningHoursRange', ...range })),
    })),
});

const tomorrowMorning = [morningAndAfternoon, morning];
const mondayMorning = [morningAndAfternoon, [], [], [], [], morning];

describe('CurrentOpeningStatus', () => {
    beforeEach(() => {
        testState.locale = 'cs';
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test.each([
        ['cs', '09:00', Open, tomorrowMorning, 'Otevřenodo 11:00, znovu od 13:00'],
        ['cs', '14:00', Open, tomorrowMorning, 'Otevřenodo 18:00'],
        ['cs', '10:30', ClosedSoon, tomorrowMorning, 'Brzy zavíráv 11:00, znovu od 13:00'],
        ['cs', '17:30', ClosedSoon, tomorrowMorning, 'Brzy zavíráv 18:00'],
        ['cs', '12:30', OpenSoon, tomorrowMorning, 'Brzy otevíráve 13:00'],
        ['cs', '11:30', Closed, tomorrowMorning, 'Zavřenootevírá ve 13:00'],
        ['cs', '19:00', Closed, tomorrowMorning, 'Zavřenootevírá zítra v 9:00'],
        ['cs', '19:00', Closed, mondayMorning, 'Zavřenootevírá v pondělí 4. 1. v 9:00'],
        ['cs', '19:00', Closed, [morningAndAfternoon, []], 'Zavřeno'],
        ['en', '09:00', Open, tomorrowMorning, 'Openuntil 11 AM, again from 1 PM'],
        ['en', '10:30', ClosedSoon, tomorrowMorning, 'Closing soonat 11 AM, again from 1 PM'],
        ['en', '11:30', Closed, tomorrowMorning, 'Closedopens at 1 PM'],
        ['en', '19:00', Closed, tomorrowMorning, 'Closedopens tomorrow at 9 AM'],
        ['en', '19:00', Closed, mondayMorning, 'Closedopens on Monday 1/4 at 9 AM'],
    ] as const)('tells in %s what comes next at %s with the status %s', (locale, time, status, week, expectedText) => {
        testState.locale = locale;
        vi.setSystemTime(`2026-12-30T${time}:00+01:00`);
        const { container } = render(<CurrentOpeningStatus openingHours={createOpeningHours(status, week)} />);

        expect(container.textContent).toBe(expectedText);
    });

    test('leaves the text to the browser, because the server renders at another time', () => {
        vi.setSystemTime('2026-12-30T09:00:00+01:00');
        const html = renderToString(<CurrentOpeningStatus openingHours={createOpeningHours(Open, tomorrowMorning)} />);

        expect(html).toContain('Otevřeno');
        expect(html).not.toContain('znovu od');
    });
});
