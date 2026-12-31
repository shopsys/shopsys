import { render, screen } from '@testing-library/react';
import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { PaginationProvider } from 'components/providers/PaginationProvider';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const state = vi.hoisted(() => ({
    asPath: '/televisions',
    query: {} as Record<string, string | string[]>,
    domainConfig: { url: 'https://example.com/', defaultLocale: 'en' },
}));

vi.mock('next/router', () => ({
    useRouter: () => ({ asPath: state.asPath, query: state.query, events: { on: vi.fn(), off: vi.fn() } }),
}));
vi.mock('components/providers/DomainConfigProvider', () => ({ useDomainConfig: () => state.domainConfig }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/queryParams/useCurrentPageQuery', () => ({ useCurrentPageQuery: () => Number(state.query.page ?? 1) }));
vi.mock('utils/queryParams/useCurrentLoadMoreQuery', () => ({
    useCurrentLoadMoreQuery: () => Number(state.query.lm ?? 0),
}));
vi.mock('utils/queryParams/useUpdateLoadMoreQuery', () => ({ useUpdateLoadMoreQuery: () => vi.fn() }));
vi.mock('utils/queryParams/useUpdatePaginationQuery', () => ({ useUpdatePaginationQuery: () => vi.fn() }));

const renderPageLinks = () => {
    render(
        <PaginationProvider paginationScrollTargetRef={null}>
            <Pagination totalCount={90} />
        </PaginationProvider>,
    );

    return screen.getAllByRole('link').map((link) => link.getAttribute('href'));
};

describe('Pagination links', () => {
    beforeEach(() => {
        state.asPath = '/televisions';
        state.query = {};
        state.domainConfig = { url: 'https://example.com/', defaultLocale: 'en' };
    });

    test('lead to the other pages of the list', () => {
        expect(renderPageLinks()).toEqual(['/televisions?page=2', '/televisions?page=3']);
    });

    test('keep the locale prefix of the domain', () => {
        state.domainConfig = { url: 'https://example.com/sk/', defaultLocale: 'sk' };

        expect(renderPageLinks()).toEqual(['/sk/televisions?page=2', '/sk/televisions?page=3']);
    });

    test('keep the sorting and leave out the page and the loaded products, also on the first page', () => {
        state.asPath = '/televisions?sort=PRICE_ASC&page=2&lm=1';
        state.query = { categorySlug: 'televisions', sort: 'PRICE_ASC', page: '2', lm: '1' };

        expect(renderPageLinks()).toEqual(['/televisions?sort=PRICE_ASC', '/televisions?sort=PRICE_ASC&page=2']);
    });

    test('leave out the internal page type, which the router adds after a click in the menu', () => {
        state.asPath = '/televisions?page=2';
        state.query = { categorySlug: 'televisions', slugType: 'front_product_list', page: '2' };

        expect(renderPageLinks()).toEqual(['/televisions', '/televisions?page=3']);
    });

    test('keep a parameter used more than once', () => {
        state.query = { utm: ['a', 'b'] };

        expect(renderPageLinks()).toEqual(['/televisions?utm=a&utm=b&page=2', '/televisions?utm=a&utm=b&page=3']);
    });
});
