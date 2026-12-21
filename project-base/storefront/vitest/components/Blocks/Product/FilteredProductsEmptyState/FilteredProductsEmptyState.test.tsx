import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilteredProductsEmptyState } from 'components/Blocks/Product/FilteredProductsEmptyState/FilteredProductsEmptyState';
import { describe, expect, test, vi } from 'vitest';

const mockResetAllFilterQueries = vi.fn();
const mockUseCurrentFilterQuery = vi.fn();

vi.mock('utils/queryParams/useUpdateFilterQuery', () => ({
    useUpdateFilterQuery: () => ({ resetAllFilterQueries: mockResetAllFilterQueries }),
}));

vi.mock('utils/queryParams/useCurrentFilterQuery', () => ({
    useCurrentFilterQuery: () => mockUseCurrentFilterQuery(),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com/' }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: () => ['/catalog'],
}));

vi.mock('components/Forms/Button/LinkButton', () => ({
    LinkButton: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a>,
}));

vi.mock('next-translate/useTranslation', () => ({
    __esModule: true,
    default: () => ({
        t: (key: string) => key,
    }),
}));

describe('FilteredProductsEmptyState', () => {
    test('clears the filters that hid all products', async () => {
        const user = userEvent.setup();
        mockUseCurrentFilterQuery.mockReturnValue({ onlyInStock: true });

        render(<FilteredProductsEmptyState />);

        expect(screen.getByText('No products match the filter')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Clear filters' }));

        expect(mockResetAllFilterQueries).toHaveBeenCalledOnce();
    });

    test('leads to all categories when the list has no products without a filter', () => {
        mockUseCurrentFilterQuery.mockReturnValue(null);

        render(<FilteredProductsEmptyState />);

        expect(screen.getByText('There are no products here yet')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'All categories' })).toHaveAttribute('href', '/catalog');
    });
});
