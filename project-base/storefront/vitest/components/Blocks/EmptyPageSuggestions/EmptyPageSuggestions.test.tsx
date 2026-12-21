import { render, screen, within } from '@testing-library/react';
import { EmptyPageSuggestions } from 'components/Blocks/EmptyPageSuggestions/EmptyPageSuggestions';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

type SliderProps = {
    products: { uuid: string; fullName: string }[];
    productItemProps?: { visibleItemsConfig?: { addToCart?: boolean } };
};

const mocks = vi.hoisted(() => ({
    suggestionsData: undefined as unknown,
}));

vi.mock('next/dynamic', () => ({
    default: () => (props: SliderProps) => (
        <ul
            data-add-to-cart={String(props.productItemProps?.visibleItemsConfig?.addToCart ?? true)}
            data-testid="products-slider"
        >
            {props.products.map((product) => (
                <li key={product.uuid}>{product.fullName}</li>
            ))}
        </ul>
    ),
}));

vi.mock('graphql/requests/autocomplete/queries/EmptyPageSuggestionsQuery.generated', () => ({
    useEmptyPageSuggestionsQuery: () => [{ data: mocks.suggestionsData }],
}));

vi.mock('components/Blocks/Product/LastVisitedProducts/DeferredLastVisitedProducts', () => ({
    DeferredLastVisitedProducts: () => <div data-testid="last-visited-products" />,
}));

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ children, href }: { children: ReactNode; href: string }) => <a href={href}>{children}</a>,
}));

vi.mock('components/Basic/Image/Image', () => ({
    Image: () => null,
}));

vi.mock('components/Basic/Icon/ArrowSecondaryIcon', () => ({
    ArrowSecondaryIcon: () => null,
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com/' }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

const SUGGESTIONS_DATA = {
    autocompleteFavorites: {
        categories: [
            { __typename: 'Category', uuid: 'tv', name: 'TV, audio', slug: '/tv-audio', mainImage: null },
            { __typename: 'Category', uuid: 'books', name: 'Books', slug: '/books', mainImage: null },
        ],
        products: [
            { uuid: 'television', fullName: 'Television' },
            { uuid: 'ticket', fullName: 'Ticket' },
        ],
    },
};

describe('EmptyPageSuggestions', () => {
    beforeEach(() => {
        mocks.suggestionsData = SUGGESTIONS_DATA;
    });

    test('offers the last visited products, then the favorite categories and products of the search', () => {
        render(<EmptyPageSuggestions />);

        const sections = screen.getAllByRole('region');
        const sectionHeadings = sections.map((section) => within(section).getByRole('heading').textContent);
        expect(screen.getByTestId('last-visited-products')).toBeInTheDocument();
        expect(sectionHeadings).toEqual(['Categories', 'Our tips']);

        const categories = within(sections[0]);
        expect(categories.getByRole('link', { name: 'All categories' })).toHaveAttribute('href', '/catalog');
        expect(categories.getByRole('link', { name: 'TV, audio' })).toHaveAttribute('href', '/tv-audio/');
        expect(categories.getByRole('link', { name: 'Books' })).toHaveAttribute('href', '/books/');

        const products = screen.getByTestId('products-slider');
        const productNames = within(products)
            .getAllByRole('listitem')
            .map((product) => product.textContent);
        expect(productNames).toEqual(['Television', 'Ticket']);
        expect(products).toHaveAttribute('data-add-to-cart', 'true');
    });

    test('hides adding to cart for a customer who may not be allowed to buy', () => {
        render(<EmptyPageSuggestions isAddToCartHidden />);

        expect(screen.getByTestId('products-slider')).toHaveAttribute('data-add-to-cart', 'false');
    });

    test('leaves out the categories and the products when the search has no favorites', () => {
        mocks.suggestionsData = { autocompleteFavorites: { categories: [], products: [] } };

        render(<EmptyPageSuggestions />);

        expect(screen.getByTestId('last-visited-products')).toBeInTheDocument();
        expect(screen.queryByRole('region')).not.toBeInTheDocument();
    });
});
