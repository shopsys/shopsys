import { render, screen } from '@testing-library/react';
import { FilterSelectedParameters } from 'components/Blocks/Product/Filter/FilterSelectedParameters';
import type { TypeProductFilterOptionsFragment } from 'graphql/requests/productFilterOptions/fragments/ProductFilterOptionsFragment.generated';
import { getEmptyDefaultProductFiltersMap } from 'utils/seoCategories/getEmptyDefaultProductFiltersMap';
import { expect, test, vi } from 'vitest';

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: unknown) => unknown) =>
        selector({ defaultProductFiltersMap: getEmptyDefaultProductFiltersMap() }),
}));
vi.mock('utils/formatting/useFormatPrice', () => ({ useFormatPrice: () => (price: string) => price }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options: Record<string, string | number> = {}) =>
            Object.entries(options).reduce((text, [name, value]) => text.replace(`{{ ${name} }}`, String(value)), key),
    }),
}));
vi.mock('utils/queryParams/useCurrentFilterQuery', () => ({
    useCurrentFilterQuery: () => ({ parameters: [{ parameter: 'width', minimalValue: 1, maximalValue: 5 }] }),
}));
vi.mock('utils/queryParams/useUpdateFilterQuery', () => ({ useUpdateFilterQuery: () => ({}) }));

test('names a selected range by its visible text including the unit', () => {
    const filterOptions = {
        parameters: [
            {
                __typename: 'ParameterSliderFilterOption',
                uuid: 'width',
                name: 'Width',
                minimalValue: 0,
                maximalValue: 10,
                unit: { name: 'cm' },
            },
        ],
    } as unknown as TypeProductFilterOptionsFragment;

    render(<FilterSelectedParameters filterOptions={filterOptions} />);

    const rangeButton = screen.getByRole('button', {
        name: /^Remove parameter range from 1\scm to 5\scm from group Width$/,
    });
    expect(rangeButton).toHaveTextContent('from 1 cm to 5 cm');
});
