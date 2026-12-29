import { GetServerSidePropsContext } from 'next';
import { getLoginUrlWithRedirect } from 'utils/auth/getLoginUrlWithRedirect';
import { describe, expect, test, vi } from 'vitest';

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: () => ['/login'],
}));

const context = { locale: 'default' } as GetServerSidePropsContext;

describe('getLoginUrlWithRedirect', () => {
    test('keeps the query of the redirect target, so it is not mixed with the query of the login page', () => {
        const loginUrl = getLoginUrlWithRedirect(
            '/customer-mcp/authorize?client_id=abc&state=x%2By',
            'https://example.com',
            context,
        );
        const redirectTarget = new URL(loginUrl, 'https://example.com').searchParams.get('r');

        expect(redirectTarget).toBe('customer-mcp/authorize?client_id=abc&state=x%2By');
    });

    test('returns the login URL without a redirect when no target is given', () => {
        expect(getLoginUrlWithRedirect('', 'https://example.com', context)).toBe('/login');
    });
});
