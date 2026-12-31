import { isStoreInSearchedPlace } from 'components/Blocks/StoreList/isStoreInSearchedPlace';
import { describe, expect, test } from 'vitest';

const store = { city: 'Hradec Králové', postcode: '500 02' };

describe('isStoreInSearchedPlace', () => {
    test.each([
        'Hradec Králové',
        'hradec kralove',
        'Hradec',
        'Hradec Králové 2',
        'Hradec Králové-Plotiště',
        '50002',
        '500 02',
        '500',
    ])('finds the store by "%s"', (searchText) => {
        expect(isStoreInSearchedPlace(store, searchText)).toBe(true);
    });

    test.each(['', '  ', 'Pardubice', 'Hradec nad Moravicí', '60200', '002'])(
        'does not find the store by "%s"',
        (searchText) => {
            expect(isStoreInSearchedPlace(store, searchText)).toBe(false);
        },
    );
});
