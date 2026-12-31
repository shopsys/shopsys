import { fireEvent, render, screen } from '@testing-library/react';
import { StoreListItem } from 'components/Blocks/StoreList/StoreListItem';
import { TIDs } from 'cypress/tids';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { type ReactNode } from 'react';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { describe, expect, test, vi } from 'vitest';

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        lang: 'en',
        t: (key: string, options?: Record<string, string>) =>
            key.replace('{{storeName}}', options?.storeName ?? '').trim(),
    }),
}));

vi.mock('components/Blocks/OpeningHours/OpeningHours', () => ({
    OpeningHours: () => <div>Store opening hours detail</div>,
}));

vi.mock('components/Blocks/OpeningHours/OpeningStatusRow', () => ({
    OpeningStatusRow: ({ pickupDate }: { pickupDate?: Date | null }) => (
        <div>
            Opening status for {pickupDate === undefined ? 'no pickup' : (pickupDate?.toISOString() ?? 'unknown day')}
        </div>
    ),
}));

vi.mock('components/Blocks/ExpectedDeliveryDateInfo/ExpectedDeliveryDateInfo', () => ({
    ExpectedDeliveryDateInfo: () => <div>Expected delivery date</div>,
}));

vi.mock('components/Blocks/StoreList/StoreContact', () => ({ StoreContact: () => null }));

vi.mock('components/Forms/Button/LinkButton', () => ({
    LinkButton: ({ children }: { children: ReactNode }) => <a href="/store-detail">{children}</a>,
}));

const store: StoreOrPacketeryPoint = {
    __typename: 'Store',
    identifier: 'store-uuid',
    slug: '/store-detail',
    name: 'Test store',
    street: 'Test street',
    postcode: '12345',
    city: 'Test city',
    distance: null,
    description: null,
    email: 'test@example.com',
    phone: '+420 123 456 789',
    specialMessage: null,
    latitude: '50',
    longitude: '14',
    country: {
        __typename: 'Country',
        name: 'Czechia',
        code: 'CZ',
    },
    openingHours: {
        status: TypeStoreOpeningStatusEnum.OpenSoon,
        dayOfWeek: 1,
        openingHoursOfDays: [],
    },
};

describe('StoreListItem', () => {
    test('expands details from the store summary in default mode', () => {
        const { container } = render(
            <StoreListItem isDistanceFromSearchText={false} isSelected={false} store={store} />,
        );
        const storeCard = container.querySelector(`[data-tid="${TIDs.store_list_item_}store-uuid"]`)!;
        const storeSummary = storeCard.querySelector('[role="button"]')!;

        expect(screen.getAllByRole('button', { name: /^Test store/ })).toHaveLength(1);

        fireEvent.click(storeSummary);

        expect(screen.getByText('Store opening hours detail')).toBeInTheDocument();
        expect(storeSummary).toHaveAttribute('aria-expanded', 'true');
    });

    test.each(['Enter', ' '])('expands details from the store summary with the %s key', (key) => {
        const { container } = render(
            <StoreListItem isDistanceFromSearchText={false} isSelected={false} store={store} />,
        );
        const storeCard = container.querySelector(`[data-tid="${TIDs.store_list_item_}store-uuid"]`)!;
        const storeSummary = storeCard.querySelector('[role="button"]')!;

        fireEvent.keyDown(storeSummary, { key });

        expect(screen.getByText('Store opening hours detail')).toBeInTheDocument();
        expect(storeSummary).toHaveAttribute('aria-expanded', 'true');
    });

    test('selects store from the card body and expands details only from the chevron in pickup selection mode', () => {
        const onSelectStoreCallback = vi.fn();
        render(
            <StoreListItem
                isDistanceFromSearchText={false}
                isSelected={false}
                mode="selectOnItemClick"
                store={store}
                onSelectStoreCallback={onSelectStoreCallback}
            />,
        );

        fireEvent.click(screen.getByRole('radio', { name: /^Test store/ }));

        expect(onSelectStoreCallback).toHaveBeenCalledWith('store-uuid');
        expect(screen.queryByText('Store opening hours detail')).not.toBeInTheDocument();
        expect(screen.queryByText('Select store')).not.toBeInTheDocument();

        const storeInfoToggle = screen.getByRole('button', { name: 'Expand store info Test store' });
        fireEvent.click(storeInfoToggle);

        expect(screen.getByText('Store opening hours detail')).toBeInTheDocument();
        expect(storeInfoToggle).toHaveAttribute('aria-expanded', 'true');
    });

    test('marks the selected store with brand border', () => {
        const { container } = render(
            <StoreListItem
                isDistanceFromSearchText={false}
                isSelected
                mode="selectOnItemClick"
                store={store}
                onSelectStoreCallback={vi.fn()}
            />,
        );

        expect(container.querySelector(`[data-tid="${TIDs.store_list_item_}store-uuid"]`)).toHaveClass(
            'border-border-brand',
        );
        expect(screen.getByRole('radio', { name: /^Test store/ })).toHaveAttribute('aria-checked', 'true');
    });

    test.each([
        ['without a pickup', undefined, 'Opening status for no pickup'],
        ['for the day of the pickup', '2026-07-10T22:00:00Z', 'Opening status for 2026-07-10T22:00:00.000Z'],
        ['for an unknown day of the pickup', null, 'Opening status for unknown day'],
    ])('keeps the opening status %s in the summary of an opened store', (_, expectedDeliveryDate, expectedText) => {
        render(
            <StoreListItem isSelected isDistanceFromSearchText={false} store={{ ...store, expectedDeliveryDate }} />,
        );

        expect(screen.getByText('Store opening hours detail')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /^Test store/ })).toHaveTextContent(expectedText);
    });

    test.each([
        ['of the visitor', false, '{{ distance }} km from you'],
        ['of the searched place', true, '{{ distance }} km away'],
    ])('shows the distance from the location %s', (_, isDistanceFromSearchText, expectedText) => {
        const { rerender } = render(
            <StoreListItem
                isDistanceFromSearchText={isDistanceFromSearchText}
                isSelected={false}
                store={{ ...store, distance: 2300 }}
            />,
        );
        expect(screen.getByText(expectedText)).toBeInTheDocument();

        rerender(
            <StoreListItem isDistanceFromSearchText={isDistanceFromSearchText} isSelected={false} store={store} />,
        );
        expect(screen.queryByText(expectedText)).not.toBeInTheDocument();
    });

    test('uses a single expandable control in default mode', () => {
        const { container } = render(
            <StoreListItem isDistanceFromSearchText={false} isSelected={false} store={store} />,
        );
        const collapsedToggle = container.querySelector<HTMLElement>('[role="button"]')!;

        expect(collapsedToggle).toHaveAccessibleName(/^Test store Test street, 12345 Test city/);
        expect(collapsedToggle).toHaveAttribute('aria-expanded', 'false');
        expect(screen.getAllByRole('button')).toHaveLength(1);

        fireEvent.click(collapsedToggle);

        expect(collapsedToggle).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getAllByRole('button')).toHaveLength(1);
    });
});
