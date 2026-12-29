import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { getGtmProductListViewEvent } from 'gtm/factories/getGtmProductListViewEvent';
import { describe, expect, test } from 'vitest';

describe('getGtmProductListViewEvent', () => {
    test.each([
        { isLuigisSlider: true, expectedLuigiListName: 'user_click_based' },
        { isLuigisSlider: false, expectedLuigiListName: undefined },
    ])(
        'sends $expectedLuigiListName as the Luigi list name when isLuigisSlider is $isLuigisSlider',
        ({ isLuigisSlider, expectedLuigiListName }) => {
            const result = getGtmProductListViewEvent(
                [],
                GtmProductListNameType.category_detail,
                1,
                9,
                'https://example.com',
                false,
                isLuigisSlider,
            );

            expect(result.ecommerce).toHaveProperty('LuigiListName', expectedLuigiListName);
        },
    );
});
