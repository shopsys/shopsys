import { render, screen } from '@testing-library/react';
import { DeferredCategoryDetailProductsWrapper } from 'components/Pages/CategoryDetail/CategoryDetailProductsWrapper/DeferredCategoryDetailProductsWrapper';
import { PaginationProvider } from 'components/providers/PaginationProvider';
import type { TypeCategoryDetailFragment } from 'graphql/requests/categories/fragments/CategoryDetailFragment.generated';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const state = vi.hoisted(() => ({ shouldRenderFullList: false, page: 1 }));

vi.mock('utils/useDeferredRender', () => ({ useDeferredRender: () => state.shouldRenderFullList }));
vi.mock('next/router', () => ({
    useRouter: () => ({
        asPath: `/televisions${state.page > 1 ? `?page=${state.page}` : ''}`,
        query: {},
        events: { on: vi.fn(), off: vi.fn() },
    }),
}));
vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com/', defaultLocale: 'en' }),
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, params?: Record<string, unknown>) => key.replace('{{ page }}', String(params?.page)),
    }),
}));
vi.mock('utils/queryParams/useCurrentPageQuery', () => ({ useCurrentPageQuery: () => state.page }));
vi.mock('utils/queryParams/useCurrentLoadMoreQuery', () => ({ useCurrentLoadMoreQuery: () => 0 }));
vi.mock('utils/queryParams/useUpdateLoadMoreQuery', () => ({ useUpdateLoadMoreQuery: () => vi.fn() }));
vi.mock('utils/queryParams/useUpdatePaginationQuery', () => ({ useUpdatePaginationQuery: () => vi.fn() }));
vi.mock('utils/loadMore/useProductsData', () => ({
    useProductsData: () => ({
        products: [],
        areProductsFetching: false,
        hasNextPage: true,
        isLoadingMoreProducts: false,
    }),
}));
vi.mock(
    'components/Pages/CategoryDetail/CategoryDetailProductsWrapper/CategoryDetailProductsWrapperPlaceholder',
    () => ({ CategoryDetailProductsWrapperPlaceholder: () => <p>Server list</p> }),
);
vi.mock('components/Pages/CategoryDetail/CategoryDetailProductsWrapper/CategoryDetailProductsWrapper', () => ({
    CategoryDetailProductsWrapper: () => <p>Full list</p>,
}));

const category = { products: { totalCount: 70 } } as TypeCategoryDetailFragment;

const getProductList = () => (
    <PaginationProvider paginationScrollTargetRef={null}>
        <DeferredCategoryDetailProductsWrapper category={category} />
    </PaginationProvider>
);

const getPageLinks = () => screen.getAllByRole('link').map((link) => link.getAttribute('href'));

describe('DeferredCategoryDetailProductsWrapper', () => {
    beforeEach(() => {
        state.shouldRenderFullList = false;
        state.page = 1;
        document.body.innerHTML = '';
    });

    test.each([
        { page: 1, expectedLinks: ['/televisions?page=2', '/televisions?page=3'] },
        { page: 2, expectedLinks: ['/televisions', '/televisions?page=3'] },
    ])('server HTML of page $page links to the other pages', ({ page, expectedLinks }) => {
        state.page = page;

        document.body.innerHTML = renderToString(getProductList());

        expect(screen.getByText('Server list')).toBeInTheDocument();
        expect(getPageLinks()).toEqual(expectedLinks);
    });

    test('keeps the same pagination when the full list replaces the server one', () => {
        const { rerender } = render(getProductList());
        const pagination = screen.getByRole('navigation');

        state.shouldRenderFullList = true;
        rerender(getProductList());

        expect(screen.getByText('Full list')).toBeInTheDocument();
        expect(screen.getByRole('navigation')).toBe(pagination);
    });
});
