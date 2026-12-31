import { extractSeoPageSlugFromUrl } from 'utils/seo/extractSeoPageSlugFromUrl';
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

const [firstDomainUrl, secondDomainUrl] = defaultTestConfig.domains.map((domainConfig) => domainConfig.url);

describe('extractSeoPageSlugFromUrl', () => {
    test.each([
        ['the homepage', '/', secondDomainUrl, '/'],
        ['an empty path', '', secondDomainUrl, '/'],
        ['an internal path', '/cart', secondDomainUrl, '/kosik'],
        ['a localized path', '/kosik', secondDomainUrl, '/kosik'],
        ['a localized path with query parameters', '/kosik?page=2', secondDomainUrl, '/kosik'],
        ['an internal path on its own domain', '/stores', firstDomainUrl, '/stores'],
    ])('returns the localized slug for %s', (_description, url, domainUrl, slug) => {
        expect(extractSeoPageSlugFromUrl(url, domainUrl)).toBe(slug);
    });

    test.each([
        ['a path that is not a static page', '/some-product', secondDomainUrl],
        ['the localized path of another domain', '/kosik', firstDomainUrl],
        ['a page that does not exist on the domain', '/stores', secondDomainUrl],
    ])('returns null for %s', (_description, url, domainUrl) => {
        expect(extractSeoPageSlugFromUrl(url, domainUrl)).toBeNull();
    });
});
