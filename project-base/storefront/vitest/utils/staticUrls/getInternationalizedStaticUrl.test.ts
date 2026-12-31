import type { StaticRewritePathKeyType } from 'config/staticRewritePaths';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';
import { describe, expect, test, vi } from 'vitest';
import { defaultTestConfig } from 'vitest/helpers/mockPublicConfig';

vi.mock('config/routes', () => ({
    routes: {
        '/cart': {
            1: '/cart',
            2: '/kosik',
        },
        '/order-detail/:urlHash': {
            1: '/order-detail/:urlHash',
            2: '/detail-objednavky/:urlHash',
        },
        '/abandoned-cart/:cartUuid': {
            1: '/abandoned-cart/:cartUuid',
        },
    },
}));

const secondDomainUrl = defaultTestConfig.domains[1].url;
const cartPath = '/cart' as StaticRewritePathKeyType;
const orderDetailPath = '/order-detail/:urlHash' as StaticRewritePathKeyType;
const abandonedCartPath = '/abandoned-cart/:cartUuid' as StaticRewritePathKeyType;

describe('getInternationalizedStaticUrl', () => {
    test('returns the localized path of the page on the domain', () => {
        expect(getInternationalizedStaticUrl(cartPath, secondDomainUrl)).toBe('/kosik');
    });

    test('replaces the parameter of the localized path', () => {
        expect(getInternationalizedStaticUrl({ url: orderDetailPath, param: 'aB-42' }, secondDomainUrl)).toBe(
            '/detail-objednavky/aB-42',
        );
    });

    test('leaves the parameter empty when it is missing', () => {
        expect(getInternationalizedStaticUrl({ url: orderDetailPath, param: null }, secondDomainUrl)).toBe(
            '/detail-objednavky/',
        );
    });

    test('returns an empty URL for a page that does not exist on the domain', () => {
        expect(getInternationalizedStaticUrl(abandonedCartPath, secondDomainUrl)).toBe('');
        expect(getInternationalizedStaticUrl({ url: abandonedCartPath, param: 'aB-42' }, secondDomainUrl)).toBe('');
    });
});
