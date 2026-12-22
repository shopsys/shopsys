import type { GetServerSidePropsContext, NextPageContext } from 'next';
import { getServerSideInternationalizedStaticUrl } from 'utils/staticUrls/getServerSideInternationalizedStaticUrl';
import { describe, expect, test, vi } from 'vitest';
import { defaultTestConfig } from 'vitest/helpers/mockPublicConfig';

vi.mock('config/routes', () => ({
    routes: {
        '/cart': {
            1: '/cart',
            2: '/kosik',
        },
        '/stores': {
            1: '/stores',
        },
    },
}));

const secondDomainUrl = defaultTestConfig.domains[1].url;
const homepageWithoutQuery = { trimmedUrlWithoutQueryParams: '/', queryParams: null };

const createContext = (resolvedUrl: string) => ({ resolvedUrl }) as GetServerSidePropsContext;

describe('getServerSideInternationalizedStaticUrl', () => {
    test('returns the localized path of a static page', () => {
        expect(getServerSideInternationalizedStaticUrl(createContext('/cart'), secondDomainUrl)).toEqual({
            trimmedUrlWithoutQueryParams: '/kosik',
            queryParams: null,
        });
    });

    test('keeps the query parameters except for the slug type', () => {
        const context = createContext('/cart?page=2&slugType=front_product_list');

        expect(getServerSideInternationalizedStaticUrl(context, secondDomainUrl)).toEqual({
            trimmedUrlWithoutQueryParams: '/kosik',
            queryParams: '?page=2',
        });
    });

    test.each([
        ['a page that does not exist on the domain', '/stores?page=2'],
        ['a localized path', '/kosik'],
        ['a path that is not a static page', '/some-product'],
    ])('returns the homepage for %s', (_description, resolvedUrl) => {
        expect(getServerSideInternationalizedStaticUrl(createContext(resolvedUrl), secondDomainUrl)).toEqual(
            homepageWithoutQuery,
        );
    });

    test('returns the homepage for a context without a resolved URL', () => {
        expect(getServerSideInternationalizedStaticUrl({} as NextPageContext, secondDomainUrl)).toEqual(
            homepageWithoutQuery,
        );
    });
});
