import { render, screen } from '@testing-library/react';
import { FilterGroupInStock } from 'components/Blocks/Product/Filter/FilterGroupInStock';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const { useCurrentFilterQueryMock } = vi.hoisted(() => ({
    useCurrentFilterQueryMock: vi.fn(),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

vi.mock('utils/queryParams/useCurrentFilterQuery', () => ({
    useCurrentFilterQuery: useCurrentFilterQueryMock,
}));

vi.mock('utils/queryParams/useUpdateFilterQuery', () => ({
    useUpdateFilterQuery: () => ({ updateFilterInStockQuery: vi.fn() }),
}));

const getLabel = () => screen.getByText('In stock').closest('label');

describe('FilterGroupInStock', () => {
    beforeEach(() => {
        useCurrentFilterQueryMock.mockReturnValue(null);
    });

    test('has the green label while it can be checked', () => {
        render(<FilterGroupInStock inStockCount={5} />);

        expect(getLabel()).toHaveClass('text-text-success');
    });

    test('has the accent label of a checked choice when it is checked', () => {
        useCurrentFilterQueryMock.mockReturnValue({ onlyInStock: true });

        render(<FilterGroupInStock inStockCount={5} />);

        expect(getLabel()).toHaveClass('text-text-accent');
        expect(getLabel()).not.toHaveClass('text-text-success');
    });

    test('has the label of a disabled choice when no product is in stock', () => {
        render(<FilterGroupInStock inStockCount={0} />);

        expect(getLabel()).toHaveClass('text-input-text-disabled');
        expect(getLabel()).not.toHaveClass('text-text-success');
    });
});
