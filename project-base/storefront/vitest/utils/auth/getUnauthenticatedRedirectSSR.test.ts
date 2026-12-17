import { STATIC_REWRITE_PATHS } from 'config/staticRewritePaths';
import type { GetServerSidePropsContext } from 'next';
import { getUnauthenticatedRedirectSSR } from 'utils/auth/getUnauthenticatedRedirectSSR';
import { beforeAll, describe, expect, test } from 'vitest';
import { defaultTestConfig } from 'vitest/helpers/mockPublicConfig';

describe('getUnauthenticatedRedirectSSR', () => {
    beforeAll(() => {
        Object.assign(STATIC_REWRITE_PATHS, {
            [defaultTestConfig.domains[0].url]: {
                '/login': '/login',
                '/customer/orders': '/customer/orders',
                '/order-withdrawal/:orderUrlHash': '/order-withdrawal/:orderUrlHash',
            },
            [defaultTestConfig.domains[1].url]: {
                '/login': '/prihlaseni',
                '/customer/orders': '/zakaznik/objednavky',
                '/customer/order-detail': '/zakaznik/detail-objednavky',
                '/order-withdrawal/:orderUrlHash': '/odstoupeni-od-smlouvy/:orderUrlHash',
            },
            [defaultTestConfig.domains[2].url]: {
                '/login': '/prihlasenie',
                '/customer/orders': '/zakaznik/objednavky',
                '/order-withdrawal/:orderUrlHash': '/odstupenie-od-zmluvy/:orderUrlHash',
            },
        });
    });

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
