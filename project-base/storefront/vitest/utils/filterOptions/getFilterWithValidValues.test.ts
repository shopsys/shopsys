import { getFilterWithValidValues } from 'utils/filterOptions/getFilterWithValidValues';
import { describe, expect, it } from 'vitest';

const VALID_UUID = '11111111-1111-4111-8111-111111111111';
const INVALID_UUID = 'not-a-uuid';
const VALID_PARAMETER = { parameter: VALID_UUID, values: [VALID_UUID] };

describe('getFilterWithValidValues tests', () => {
    it.each([
        {
            description: 'an invalid UUID in a list of UUIDs',
            filter: { flags: [INVALID_UUID], onlyInStock: true },
            expected: { onlyInStock: true },
        },
        {
            description: 'a list of UUIDs that is not an array',
            filter: { brands: VALID_UUID, onlyInStock: true },
            expected: { onlyInStock: true },
        },
        {
            description: 'a price or a range value that is not a number',
            filter: { minimalPrice: '100', parameters: [{ ...VALID_PARAMETER, maximalValue: '5' }] },
            expected: { parameters: [VALID_PARAMETER] },
        },
        {
            description: 'a price that is not a finite number',
            filter: JSON.parse(`{"maximalPrice": 1e400, "brands": ["${VALID_UUID}"]}`),
            expected: { brands: [VALID_UUID] },
        },
        {
            description: 'onlyInStock that is not a boolean',
            filter: { onlyInStock: 'yes', brands: [VALID_UUID] },
            expected: { brands: [VALID_UUID] },
        },
        {
            description: 'parameters that are not an array',
            filter: { parameters: VALID_PARAMETER, brands: [VALID_UUID] },
            expected: { brands: [VALID_UUID] },
        },
        {
            description: 'a parameter that is not an object',
            filter: { parameters: [VALID_UUID, VALID_PARAMETER] },
            expected: { parameters: [VALID_PARAMETER] },
        },
        {
            description: 'a parameter with an invalid UUID',
            filter: { parameters: [{ parameter: INVALID_UUID, values: [VALID_UUID] }, VALID_PARAMETER] },
            expected: { parameters: [VALID_PARAMETER] },
        },
        {
            description: 'a parameter without any value or range left',
            filter: { parameters: [{ parameter: VALID_UUID, values: [INVALID_UUID] }], brands: [VALID_UUID] },
            expected: { brands: [VALID_UUID] },
        },
        {
            description: 'a filter that is not an object',
            filter: [VALID_UUID],
            expected: null,
        },
    ])('removes $description', ({ filter, expected }) => {
        expect(getFilterWithValidValues(filter)).toStrictEqual(expected);
    });

    it('keeps valid values next to the removed invalid ones', () => {
        expect(getFilterWithValidValues({ brands: [VALID_UUID, INVALID_UUID] })).toStrictEqual({
            brands: [VALID_UUID],
        });
    });

    it('returns null when no valid value is left', () => {
        expect(getFilterWithValidValues({ brands: [INVALID_UUID] })).toBe(null);
    });

    it('returns the same filter when all its values are valid', () => {
        const filter = {
            brands: [VALID_UUID],
            flags: [VALID_UUID],
            minimalPrice: 100,
            maximalPrice: 1000,
            onlyInStock: true,
            parameters: [VALID_PARAMETER, { parameter: VALID_UUID, minimalValue: 1, maximalValue: 5 }],
        };

        expect(getFilterWithValidValues(filter)).toBe(filter);
    });
});
