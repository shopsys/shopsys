import { NextRequest } from 'next/server';
import { handleStaticRoutes } from 'utils/middleware/staticRouteHandlers';
import { describe, expect, test, vi } from 'vitest';

vi.mock('config/routes', () => ({
    routes: {
        '/cart': {
            1: '/cart',
            2: '/kosik',
        },
        '/customer': {
            1: '/customer',
        },
        '/customer/complaints': {
            1: '/customer/complaints',
            2: '/moje-reklamace',
        },
        '/customer/orders': {
            1: '/customer/orders',
            2: '/zakaznik/objednavky',
        },
        '/stores': {
            1: '/stores',
            2: '/o-nas/prodejny',
        },
        '/abandoned-cart/:cartUuid': {
            1: '/abandoned-cart/:cartUuid',
        },
        '/order-detail/:urlHash': {
            1: '/order-detail/:urlHash',
            2: '/detail-objednavky/:urlHash',
        },
        '/personal-data-overview': {
            1: '/personal-data-overview',
            2: '/prehled-osobnich-udaju',
        },
        '/personal-data-overview/:hash': {
            1: '/personal-data-overview/:hash',
            2: '/prehled-osobnich-udaju/:hash',
        },
    },
}));

const ORIGIN = 'https://shop.example';

const getRewriteTarget = (requestedPath: string, domainId: number): string | null => {
    const response = handleStaticRoutes(new NextRequest(`${ORIGIN}${requestedPath}`), domainId, ORIGIN);

    return response ? response.headers.get('x-middleware-rewrite') : null;
};

describe('handleStaticRoutes', () => {
    test.each([
        ['a localized path', '/kosik', 2, '/cart'],
        ['a path that is not translated on the domain', '/cart', 1, '/cart'],
        ['a localized path with more segments', '/zakaznik/objednavky', 2, '/customer/orders'],
        ['a localized path longer than the internal path', '/o-nas/prodejny', 2, '/stores'],
        ['a localized path shorter than the internal path', '/moje-reklamace', 2, '/customer/complaints'],
        ['a page that is a parent of another page', '/customer', 1, '/customer'],
        ['a localized path with a parameter', '/detail-objednavky/aB-42', 2, '/order-detail/aB-42'],
        ['a page without the parameter of its sibling', '/prehled-osobnich-udaju', 2, '/personal-data-overview'],
        [
            'a page with the parameter of its sibling',
            '/prehled-osobnich-udaju/aB-42',
            2,
            '/personal-data-overview/aB-42',
        ],
    ])('rewrites %s to the internal path', (_description, requestedPath, domainId, internalPath) => {
        expect(getRewriteTarget(requestedPath, domainId)).toBe(`${ORIGIN}${internalPath}`);
    });

    test('keeps the query parameters of the request', () => {
        expect(getRewriteTarget('/kosik?page=2&sort=name', 2)).toBe(`${ORIGIN}/cart?page=2&sort=name`);
    });

    test.each([
        ['a path that is not a static page', '/some-product', 2],
        ['the localized path of another domain', '/kosik', 1],
        ['a page that does not exist on the domain', '/abandoned-cart/aB-42', 2],
        ['a page missing on the domain that has its child page', '/zakaznik', 2],
        ['a parameter page with an extra segment', '/detail-objednavky/aB-42/extra', 2],
    ])('does not rewrite %s', (_description, requestedPath, domainId) => {
        expect(getRewriteTarget(requestedPath, domainId)).toBeNull();
    });
});
