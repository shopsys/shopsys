import { DEFAULT_SORT } from 'config/constants';
import { TypeProductOrderingModeEnum } from 'graphql/types';
import { FilterQueries } from 'types/urlQueries';
import { buildNewQueryAfterFilterChange } from 'utils/filterOptions/buildNewQueryAfterFilterChange';
import { describe, expect, test } from 'vitest';

describe('buildNewQueryAfterFilterChange tests', () => {
    test('the same selection should produce the same filter regardless of the order of selecting', () => {
        const getFilterQuery = (filter: FilterQueries) => buildNewQueryAfterFilterChange({}, filter, undefined).filter;

        const filterQuery = getFilterQuery({
            onlyInStock: true,
            minimalPrice: 100,
            brands: ['brand-1', 'brand-2'],
            flags: ['flag-1', 'flag-2'],
            parameters: [
                { parameter: 'parameter-1', values: ['value-1', 'value-2'] },
                { parameter: 'parameter-2', minimalValue: 1, maximalValue: 5 },
            ],
        });
        const filterQueryInOtherOrder = getFilterQuery({
            parameters: [
                { maximalValue: 5, minimalValue: 1, parameter: 'parameter-2' },
                { values: ['value-2', 'value-1'], parameter: 'parameter-1' },
            ],
            flags: ['flag-2', 'flag-1'],
            brands: ['brand-2', 'brand-1'],
            minimalPrice: 100,
            onlyInStock: true,
        });

        expect(filterQueryInOtherOrder).toBe(filterQuery);
    });

    test('a deselected availability should leave no trace in the filter', () => {
        const newQuery = buildNewQueryAfterFilterChange({}, { onlyInStock: false, brands: ['foo'] }, undefined);

        expect(newQuery.filter).toBe('{"brands":["foo"]}');
    });

    test('building new query after filter change should set page and loadmore to undefined', () => {
        const newQuery = buildNewQueryAfterFilterChange(
            { filter: 'foobar', lm: '2', page: '3' },
            { brands: ['foo'], flags: ['bar'] },
            TypeProductOrderingModeEnum.NameAsc,
        );

        expect(newQuery).toStrictEqual({
            filter: '{"brands":["foo"],"flags":["bar"]}',
            lm: undefined,
            page: undefined,
            sort: 'NAME_ASC',
        });
    });

    test('building new query after filter change with empty filter should set the filter to undefined', () => {
        const newQuery = buildNewQueryAfterFilterChange(
            { filter: 'foobar', lm: '2', page: '3' },
            {
                onlyInStock: false,
                minimalPrice: undefined,
                maximalPrice: undefined,
                brands: [],
                flags: [],
                parameters: [],
            },
            TypeProductOrderingModeEnum.NameAsc,
        );

        expect(newQuery).toStrictEqual({
            filter: undefined,
            lm: undefined,
            page: undefined,
            sort: 'NAME_ASC',
        });
    });

    test('building new query with undefined new sort should keep the old sort', () => {
        const newQuery = buildNewQueryAfterFilterChange(
            { filter: 'foobar', lm: '2', page: '3', sort: TypeProductOrderingModeEnum.PriceAsc },
            { brands: ['foo'], flags: ['bar'] },
            undefined,
        );

        expect(newQuery).toStrictEqual({
            filter: '{"brands":["foo"],"flags":["bar"]}',
            lm: undefined,
            page: undefined,
            sort: 'PRICE_ASC',
        });
    });

    test('building new query with new sort equal to the default sort should keep the old sort', () => {
        const newQuery = buildNewQueryAfterFilterChange(
            { filter: 'foobar', lm: '2', page: '3', sort: TypeProductOrderingModeEnum.PriceAsc },
            { brands: ['foo'], flags: ['bar'] },
            DEFAULT_SORT,
        );

        expect(newQuery).toStrictEqual({
            filter: '{"brands":["foo"],"flags":["bar"]}',
            lm: undefined,
            page: undefined,
            sort: 'PRICE_ASC',
        });
    });
});
