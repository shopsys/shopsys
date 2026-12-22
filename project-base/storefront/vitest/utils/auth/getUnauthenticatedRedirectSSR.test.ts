import type { GetServerSidePropsContext } from 'next';
import { getUnauthenticatedRedirectSSR } from 'utils/auth/getUnauthenticatedRedirectSSR';
import { describe, expect, test, vi } from 'vitest';
import { defaultTestConfig } from 'vitest/helpers/mockPublicConfig';

vi.mock('config/routes', () => ({
    routes: {
        '/login': {
            1: '/login',
            2: '/prihlaseni',
            3: '/prihlasenie',
        },
        '/customer/orders': {
            1: '/customer/orders',
            2: '/zakaznik/objednavky',
            3: '/zakaznik/objednavky',
        },
        '/customer/order-detail': {
            2: '/zakaznik/detail-objednavky',
        },
        '/order-withdrawal/:orderUrlHash': {
            1: '/order-withdrawal/:orderUrlHash',
            2: '/odstoupeni-od-smlouvy/:orderUrlHash',
            3: '/odstupenie-od-zmluvy/:orderUrlHash',
        },
    },
}));

describe('getUnauthenticatedRedirectSSR', () => {
    test.each([
        [0, 'default', '/customer/orders', null, '/login?r=customer%2Forders'],
        [1, 'default', '/customer/orders', null, '/prihlaseni?r=zakaznik%2Fobjednavky'],
        [2, 'sk', '/customer/orders', null, '/sk/prihlasenie?r=zakaznik%2Fobjednavky'],
        [
            1,
            'default',
            '/customer/order-detail',
            '?orderNumber=123&page=2',
            '/prihlaseni?r=zakaznik%2Fdetail-objednavky%3ForderNumber%3D123%26page%3D2',
        ],
        [0, 'default', '/order-withdrawal/aB-42', null, '/login?r=order-withdrawal%2FaB-42'],
        [1, 'default', '/order-withdrawal/aB-42', null, '/prihlaseni?r=odstoupeni-od-smlouvy%2FaB-42'],
        [2, 'sk', '/order-withdrawal/aB-42', null, '/sk/prihlasenie?r=odstupenie-od-zmluvy%2FaB-42'],
        [1, 'default', '/custom-page', null, '/prihlaseni?r=custom-page'],
        [1, 'default', '', null, '/prihlaseni'],
    ] as const)(
        'redirects domain %i (locale %s) from "%s" with query %s to "%s"',
        (domainIndex, locale, path, query, destination) => {
            const context = { locale } as GetServerSidePropsContext;

            expect(
                getUnauthenticatedRedirectSSR(path, defaultTestConfig.domains[domainIndex].url, context, query),
            ).toEqual({
                redirect: { statusCode: 302, destination },
            });
        },
    );
});
