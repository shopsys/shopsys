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

        await user.click(screen.getByRole('button', { name: 'Clear filters' }));

        expect(mockResetAllFilterQueries).toHaveBeenCalledOnce();
    });

    test('offers no button when no filter is applied', () => {
        mockUseCurrentFilterQuery.mockReturnValue(null);

        render(<FilteredProductsEmptyState />);

        expect(screen.getByText('No results match the filter')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});
