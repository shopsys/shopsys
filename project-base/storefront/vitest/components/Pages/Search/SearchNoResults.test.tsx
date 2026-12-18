import { render, screen, within } from '@testing-library/react';
import { SearchNoResults } from 'components/Pages/Search/SearchNoResults';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';

const mockUseNavigationQuery = vi.fn();

vi.mock('graphql/requests/navigation/queries/NavigationQuery.generated', () => ({
    useNavigationQuery: () => mockUseNavigationQuery(),
}));

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ href, type, children }: { href: string; type?: string; children: ReactNode }) => (
        <a data-page-type={type} href={href}>
            {children}
        </a>
    ),
}));

vi.mock('next-translate/useTranslation', () => ({
    __esModule: true,
    default: () => ({
        t: (key: string, query?: Record<string, string>) =>
            Object.entries(query ?? {}).reduce(
                (translation, [name, value]) => translation.replace(`{{${name}}}`, value),
                key,
            ),
    }),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com' }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));

const getCategory = (name: string, slug: string) => ({
    __typename: 'Category' as const,
    uuid: slug,
    name,
    slug,
    mainImage: null,
    children: [],
});

const getNavigationItem = (name: string, columns: ReturnType<typeof getCategory>[][]) => ({
    __typename: 'NavigationItem' as const,
    name,
    type: columns.length ? 'categories' : 'link',
    link: columns.length ? null : '/garden',
    routeName: null,
    categoriesByColumns: columns.map((categories, index) => ({
        __typename: 'NavigationItemCategoriesByColumns' as const,
        columnNumber: index + 1,
        categories,
    })),
});

describe('SearchNoResults', () => {
    test('shows the search string, the tips, the categories of the main menu once each and the contact', () => {
        mockUseNavigationQuery.mockReturnValue([
            {
                data: {
                    navigation: [
                        getNavigationItem('Catalog', [
                            [getCategory('Electronics', '/electronics'), getCategory('Books', '/books')],
                            [getCategory('Food', '/food')],
                        ]),
                        getNavigationItem('Bookworm', [[getCategory('Books', '/books')]]),
                        getNavigationItem('Growing', []),
                    ],
                },
            },
        ]);

        render(<SearchNoResults searchString="xyzqwe" />);

        expect(screen.getByText('No products matched "xyzqwe"')).toBeInTheDocument();
        expect(screen.getByText('Check the spelling, use fewer words or try a more general term.')).toBeInTheDocument();

        const categoriesNavigation = screen.getByRole('navigation', { name: 'Or browse the main categories' });
        const categoryLinks = within(categoriesNavigation).getAllByRole('link');
        expect(categoryLinks.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
            ['Electronics', '/electronics'],
            ['Books', '/books'],
            ['Food', '/food'],
        ]);
        expect(categoryLinks.every((link) => link.dataset.pageType === 'category')).toBe(true);

        expect(screen.getByRole('link', { name: 'Write to us' })).toHaveAttribute('href', '/contact-form');
    });

    test('keeps the tips and the contact without categories while the navigation is not loaded', () => {
        mockUseNavigationQuery.mockReturnValue([{ data: undefined }]);

        render(<SearchNoResults searchString="xyzqwe" />);

        expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Write to us' })).toBeInTheDocument();
    });
});
