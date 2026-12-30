import { fireEvent, render, screen } from '@testing-library/react';
import { StoreDetailContent } from 'components/Pages/StoreDetail/StoreDetailContent';
import { TIDs } from 'cypress/tids';
import { TypeStoreDetailFragment } from 'graphql/requests/stores/fragments/StoreDetailFragment.generated';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import type { ReactElement } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const updatePortalContent = vi.fn<(content: ReactElement<{ initialIndex: number }>) => void>();

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        lang: 'en',
        t: (key: string, options?: Record<string, string | number>) =>
            key.replace(/{{ ?(\w+) ?}}/g, (_match, name: string) => String(options?.[name] ?? '')),
    }),
}));

vi.mock('next/dynamic', () => ({ default: () => () => null }));

vi.mock('components/Blocks/OpeningHours/OpeningHours', () => ({ OpeningHours: () => null }));

vi.mock('components/Blocks/OpeningHours/CurrentOpeningStatus', () => ({ CurrentOpeningStatus: () => null }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com/' }),
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({ updatePortalContent, closePortalContent: vi.fn(), storeCurrentFocus: vi.fn() }),
}));

const createImages = (count: number): TypeStoreDetailFragment['storeImages'] =>
    Array.from({ length: count }, (_, index) => ({
        __typename: 'Image',
        name: null,
        url: `https://example.com/store-${index + 1}.jpg`,
    }));

const store: TypeStoreDetailFragment = {
    __typename: 'Store',
    uuid: 'ostrava',
    slug: '/ostrava',
    storeName: 'Ostrava',
    description: 'Behind the main entrance',
    directions: 'Take the bus 9',
    seo: {
        __typename: 'SeoAttributes',
        title: null,
        metaDescription: null,
        h1: 'Ostrava department store',
        metaRobots: null,
        canonicalUrl: null,
    },
    street: 'Koksární 10',
    city: 'Ostrava',
    postcode: '70200',
    country: { __typename: 'Country', name: 'Czechia', code: 'CZ' },
    openingHours: { status: TypeStoreOpeningStatusEnum.Open, dayOfWeek: 1, openingHoursOfDays: [] },
    email: 'ostrava@example.com',
    phone: '+420 123 456 789',
    specialMessage: 'Tomorrow 20 % off',
    latitude: '49.85',
    longitude: '18.29',
    breadcrumb: [],
    storeImages: [],
};

const getImageButtons = () => screen.queryAllByRole('button', { name: /^Open image gallery of store Ostrava/ });

describe('StoreDetailContent', () => {
    beforeEach(() => {
        updatePortalContent.mockClear();
    });

    test('shows the address, the contacts and the texts of the store under headings', () => {
        render(<StoreDetailContent store={store} />);

        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ostrava department store');
        expect(screen.getByRole('group')).toHaveTextContent('Koksární 10, 70200 Ostrava');
        expect(screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)).toEqual([
            'Opening hours',
            'How to reach us',
            'Store description',
        ]);
        expect(screen.getByText('Tomorrow 20 % off')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Call to +420 123 456 789' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Mail to ostrava@example.com' })).toBeInTheDocument();
        expect(screen.getByText('Take the bus 9')).toBeInTheDocument();
        expect(screen.getByText('Behind the main entrance')).toBeInTheDocument();
    });

    test('offers the route to the store by a link on desktop and by a button on mobile', () => {
        render(<StoreDetailContent store={store} />);
        const [link, button] = screen.getAllByRole('link', { name: 'Navigate to the store Ostrava' });

        expect(link).toHaveClass('max-vl:hidden');
        expect(button).toHaveClass('vl:hidden');
        expect(link).toHaveAttribute('href', expect.stringContaining('google.com/maps/dir'));
        expect(button).toHaveAttribute('href', link.getAttribute('href'));
    });

    test('leaves out everything the store does not have', () => {
        const { container } = render(
            <StoreDetailContent
                store={{
                    ...store,
                    description: null,
                    directions: null,
                    specialMessage: null,
                    phone: null,
                    email: null,
                    latitude: null,
                    longitude: null,
                }}
            />,
        );

        expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1);
        expect(screen.queryByRole('link', { name: /^(Call|Mail)/ })).not.toBeInTheDocument();
        expect(container.querySelector(`[data-tid="${TIDs.stores_map}"]`)).not.toBeInTheDocument();
        expect(getImageButtons()).toHaveLength(0);
        // only the line above the route is left
        expect(container.querySelectorAll('[class*="border-t"]')).toHaveLength(1);
    });

    test('shows all images, each opens the gallery at its position', () => {
        render(<StoreDetailContent store={{ ...store, storeImages: createImages(5) }} />);
        expect(getImageButtons()).toHaveLength(5);

        fireEvent.click(getImageButtons()[3]);

        expect(updatePortalContent.mock.lastCall?.[0].props.initialIndex).toBe(3);
    });
});
