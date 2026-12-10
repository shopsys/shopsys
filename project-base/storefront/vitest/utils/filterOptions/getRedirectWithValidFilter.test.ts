import { getRedirectWithValidFilter } from 'utils/filterOptions/getRedirectWithValidFilter';
import { FILTER_QUERY_PARAMETER_NAME, SORT_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { describe, expect, it } from 'vitest';

const VALID_UUID = '11111111-1111-4111-8111-111111111111';
const INVALID_UUID = 'not-a-uuid';

describe('getRedirectWithValidFilter tests', () => {
    it('does not redirect when the filter is valid', () => {
        expect(
            getRedirectWithValidFilter('/tv-audio', {
                [FILTER_QUERY_PARAMETER_NAME]: JSON.stringify({ brands: [VALID_UUID] }),
            }),
        ).toBe(undefined);
    });

    it('redirects without the filter when it is not a valid JSON', () => {
        expect(getRedirectWithValidFilter('/tv-audio', { [FILTER_QUERY_PARAMETER_NAME]: '{' })).toStrictEqual({
            redirect: { destination: '/tv-audio', permanent: false },
        });
    });

    it('redirects without the filter when it is repeated', () => {
        expect(
            getRedirectWithValidFilter('/tv-audio', {
                [FILTER_QUERY_PARAMETER_NAME]: ['a', 'b'],
                [SORT_QUERY_PARAMETER_NAME]: 'PRICE_ASC',
            }),
        ).toStrictEqual({
            redirect: { destination: `/tv-audio?${SORT_QUERY_PARAMETER_NAME}=PRICE_ASC`, permanent: false },
        });
    });

    it('redirects with the valid part of the filter and keeps the sort', () => {
        expect(
            getRedirectWithValidFilter('/tv-audio', {
                categorySlug: '/tv-audio',
                [FILTER_QUERY_PARAMETER_NAME]: JSON.stringify({ brands: [VALID_UUID, INVALID_UUID] }),
                [SORT_QUERY_PARAMETER_NAME]: 'PRICE_ASC',
            }),
        ).toStrictEqual({
            redirect: {
                destination: `/tv-audio?${new URLSearchParams({
                    [FILTER_QUERY_PARAMETER_NAME]: JSON.stringify({ brands: [VALID_UUID] }),
                    [SORT_QUERY_PARAMETER_NAME]: 'PRICE_ASC',
                })}`,
                permanent: false,
            },
        });
    });

    it('redirects without the filter when no valid value is left', () => {
        expect(
            getRedirectWithValidFilter('/tv-audio', {
                [FILTER_QUERY_PARAMETER_NAME]: JSON.stringify({ brands: [INVALID_UUID] }),
            }),
        ).toStrictEqual({
            redirect: { destination: '/tv-audio', permanent: false },
        });
    });
});
