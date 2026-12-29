import { GtmPageType } from 'gtm/enums/GtmPageType';
import { getGtmPageInfoType } from 'gtm/utils/getGtmPageInfoType';
import { describe, expect, test } from 'vitest';

describe('getGtmPageInfoType', () => {
    test('sends an undefined slug for a breadcrumb without an address and keeps the other breadcrumbs', () => {
        const result = getGtmPageInfoType(GtmPageType.other, [
            { __typename: 'Link', name: 'My orders', slug: '/customer/orders' },
            { __typename: 'Link', name: '202600001', slug: '' },
        ]);

        expect(result.breadcrumbs).toStrictEqual([
            { __typename: 'Link', name: 'My orders', slug: '/customer/orders' },
            { __typename: 'Link', name: '202600001', slug: undefined },
        ]);
    });

    test('sends an empty array for a page without breadcrumbs', () => {
        expect(getGtmPageInfoType(GtmPageType.homepage).breadcrumbs).toEqual([]);
    });
});
