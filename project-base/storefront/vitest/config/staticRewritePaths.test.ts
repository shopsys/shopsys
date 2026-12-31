import {
    getAllLocalizedStaticPaths,
    getLocalizedStaticPath,
    getStaticRewritePathByLocalizedPath,
    getStaticRewritePathKeyType,
    getStaticRewritePaths,
} from 'config/staticRewritePaths';
import { describe, expect, test, vi } from 'vitest';

vi.mock('config/routes', () => ({
    routes: {
        '/stores': {
            1: '/stores',
            2: '/obchodni-domy',
        },
        '/abandoned-cart/:cartUuid': {
            1: '/abandoned-cart/:cartUuid',
        },
        '/cart': {
            1: '/cart',
            2: '/kosik',
            3: '/kosik',
        },
    },
}));

describe('getStaticRewritePaths', () => {
    test('returns the localized paths of the domain in the order of the routes', () => {
        expect(Object.entries(getStaticRewritePaths(1))).toEqual([
            ['/stores', '/stores'],
            ['/abandoned-cart/:cartUuid', '/abandoned-cart/:cartUuid'],
            ['/cart', '/cart'],
        ]);
    });

    test('leaves out the pages that do not exist on the domain', () => {
        expect(getStaticRewritePaths(2)).toEqual({ '/stores': '/obchodni-domy', '/cart': '/kosik' });
        expect(getStaticRewritePaths(3)).toEqual({ '/cart': '/kosik' });
    });

    test('returns no paths for a domain without any page', () => {
        expect(getStaticRewritePaths(4)).toEqual({});
    });
});

describe('getLocalizedStaticPath', () => {
    test.each([
        ['/cart', 1, '/cart'],
        ['/cart', 2, '/kosik'],
        ['/abandoned-cart/:cartUuid', 2, undefined],
        ['/kosik', 2, undefined],
        ['/unknown', 1, undefined],
    ])('localizes "%s" on domain %i as %s', (staticRewritePath, domainId, localizedPath) => {
        expect(getLocalizedStaticPath(staticRewritePath, domainId)).toBe(localizedPath);
    });
});

describe('getStaticRewritePathKeyType', () => {
    test('returns the path of a page that exists on the domain', () => {
        expect(getStaticRewritePathKeyType('/abandoned-cart/:cartUuid', 1)).toBe('/abandoned-cart/:cartUuid');
    });

    test.each([
        ['a page missing on the domain', '/abandoned-cart/:cartUuid', 2],
        ['a localized path', '/kosik', 2],
        ['an unknown path', '/unknown', 1],
    ])('returns null for %s', (_description, path, domainId) => {
        expect(getStaticRewritePathKeyType(path, domainId)).toBeNull();
    });
});

describe('getStaticRewritePathByLocalizedPath', () => {
    test.each([
        ['/kosik', 2, '/cart'],
        ['/obchodni-domy', 2, '/stores'],
        ['/abandoned-cart/:cartUuid', 1, '/abandoned-cart/:cartUuid'],
        ['/kosik', 1, undefined],
        ['/obchodni-domy', 3, undefined],
        ['/abandoned-cart/:cartUuid', 2, undefined],
        ['/unknown', 1, undefined],
    ])('finds the page of "%s" on domain %i as %s', (localizedPath, domainId, staticRewritePath) => {
        expect(getStaticRewritePathByLocalizedPath(localizedPath, domainId)).toBe(staticRewritePath);
    });
});

describe('getAllLocalizedStaticPaths', () => {
    test('returns every localized path of every domain once', () => {
        expect(getAllLocalizedStaticPaths()).toEqual([
            '/stores',
            '/obchodni-domy',
            '/abandoned-cart/:cartUuid',
            '/cart',
            '/kosik',
        ]);
    });
});
