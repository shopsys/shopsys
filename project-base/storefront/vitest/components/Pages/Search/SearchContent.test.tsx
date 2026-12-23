import { render, screen } from '@testing-library/react';
import { SearchContent } from 'components/Pages/Search/SearchContent';
import type { TypeSearchQuery } from 'graphql/requests/search/queries/SearchQuery.generated';
import type { ReactNode } from 'react';
import { expect, test, vi } from 'vitest';

vi.mock('components/Blocks/SimpleNavigation/SimpleNavigationListItem', () => ({
    SimpleNavigationListItem: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

test('names every navigation of the search results by what it lists', () => {
    const searchResults = {
        articlesSearch: [{ name: 'How to choose a TV', slug: '/how-to-choose-a-tv' }],
        brandSearch: [{ name: 'Philips', slug: '/philips' }],
        categoriesSearch: { edges: [{ node: { name: 'TVs', slug: '/tvs' } }] },
    } as unknown as TypeSearchQuery;

    render(<SearchContent searchResults={searchResults} />);

    expect(screen.getByRole('navigation', { name: 'Found articles' })).toHaveTextContent('How to choose a TV');
    expect(screen.getByRole('navigation', { name: 'Found brands' })).toHaveTextContent('Philips');
    expect(screen.getByRole('navigation', { name: 'Found categories' })).toHaveTextContent('TVs');
});
