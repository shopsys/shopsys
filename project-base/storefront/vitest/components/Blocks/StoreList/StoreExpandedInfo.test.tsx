import { render, screen } from '@testing-library/react';
import { StoreExpandedInfo } from 'components/Blocks/StoreList/StoreExpandedInfo';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import type { ReactNode } from 'react';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { describe, expect, test, vi } from 'vitest';

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        lang: 'en',
        t: (key: string, options?: Record<string, string>) =>
            key.replace(/{{(\w+)}}/g, (_match, name: string) => options?.[name] ?? ''),
    }),
}));

vi.mock('components/Basic/Animations/AnimateCollapseDiv', () => ({
    AnimateCollapseDiv: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('components/Blocks/OpeningHours/OpeningHours', () => ({ OpeningHours: () => null }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com/' }),
}));

vi.mock('store/useSessionStore', () => ({ useSessionStore: () => vi.fn() }));

const store: StoreOrPacketeryPoint = {
    __typename: 'Store',
    identifier: 'ostrava',
    slug: '/ostrava',
    name: 'Ostrava',
    street: 'Koksární 10',
    postcode: '70200',
    city: 'Ostrava',
    distance: null,
    description: null,
    email: 'ostrava@example.com',
    phone: '+420 123 456 789',
    specialMessage: null,
    latitude: '49.85',
    longitude: '18.29',
    country: { __typename: 'Country', name: 'Czechia', code: 'CZ' },
    openingHours: { status: TypeStoreOpeningStatusEnum.Open, dayOfWeek: 1, openingHoursOfDays: [] },
};

const renderStoreInfo = (overrides: Partial<StoreOrPacketeryPoint> = {}) =>
    render(
        <StoreExpandedInfo
            isSelected={false}
            keyName="ostrava"
            shouldShowSelectButton={false}
            store={{ ...store, ...overrides }}
        />,
    );

const getDestination = () => {
    const navigationLink = screen.getByRole<HTMLAnchorElement>('link', { name: 'Navigate to Ostrava' });

    return new URL(navigationLink.href).searchParams.get('destination');
};

describe('StoreExpandedInfo', () => {
    test('offers the route to the store in a new tab', () => {
        renderStoreInfo();
        const navigationLink = screen.getByRole<HTMLAnchorElement>('link', { name: 'Navigate to Ostrava' });

        expect(navigationLink.href).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&/);
        expect(navigationLink).toHaveAttribute('target', '_blank');
        expect(getDestination()).toBe('49.85,18.29');
    });

    test('navigates to the address of a store without coordinates', () => {
        renderStoreInfo({ latitude: null, longitude: null });

        expect(getDestination()).toBe('Koksární 10, 70200 Ostrava, Czechia');
    });

    test('shows only the contacts the store has', () => {
        renderStoreInfo({ email: null });

        expect(screen.getByRole('link', { name: /123 456 789/ })).toHaveAttribute('href', 'tel:+420123456789');
        expect(screen.queryByRole('link', { name: /example\.com/ })).not.toBeInTheDocument();
    });
});
