import { render, screen } from '@testing-library/react';
import { FilterSelectedParameters } from 'components/Blocks/Product/Filter/FilterSelectedParameters';
import { TypeProductFilterOptionsFragment } from 'graphql/requests/productFilterOptions/fragments/ProductFilterOptionsFragment.generated';
import { getEmptyDefaultProductFiltersMap } from 'utils/seoCategories/getEmptyDefaultProductFiltersMap';
import { describe, expect, test, vi } from 'vitest';

vi.mock('utils/queryParams/useUpdateFilterQuery', () => ({ useUpdateFilterQuery: () => ({}) }));
vi.mock('utils/formatting/useFormatPrice', () => ({ useFormatPrice: () => String }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: unknown) => unknown) =>
        selector({ defaultProductFiltersMap: getEmptyDefaultProductFiltersMap() }),
}));
vi.mock('utils/queryParams/useCurrentFilterQuery', () => ({
    useCurrentFilterQuery: () => ({
        brands: ['a-sony', 'b-apple'],
        parameters: [
            { parameter: 'a-weight', values: ['light'] },
            { parameter: 'b-color', values: ['black'] },
            { parameter: 'c-unavailable', values: ['unknown'] },
        ],
    }),
}));

const getParameterOption = (uuid: string, name: string, valueUuid: string) => ({
    __typename: 'ParameterCheckboxFilterOption',
    uuid,
    name,
    values: [{ uuid: valueUuid, text: valueUuid }],
});

const filterOptions = {
    brands: [
        { brand: { uuid: 'b-apple', name: 'Apple' } },
        { brand: { uuid: 'a-sony', name: 'Sony' } },
        { brand: { uuid: 'c-philips', name: 'Philips' } },
    ],
    flags: [],
    parameters: [getParameterOption('b-color', 'Color', 'black'), getParameterOption('a-weight', 'Weight', 'light')],
} as unknown as TypeProductFilterOptionsFragment;

describe('FilterSelectedParameters', () => {
    test('lists the selected values in the order of the filter options instead of the order in the URL', () => {
        render(<FilterSelectedParameters filterOptions={filterOptions} />);

        const selectedValues = screen
            .getAllByRole('button')
            .map((button) => button.textContent)
            .filter((text) => text !== 'Clear all');

        expect(selectedValues).toEqual(['Apple', 'Sony', 'black', 'light']);
    });
});
