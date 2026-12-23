import { act, render, waitFor } from '@testing-library/react';
import { cacheExchange } from '@urql/exchange-graphcache';
import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { BlogCategoryArticlesDocument } from 'graphql/requests/blogCategories/queries/BlogCategoryArticlesQuery.generated';
import { decode } from 'js-base64';
import { getServerSideProps } from 'pages/blogCategories/[blogCategorySlug]';
import { renderToString } from 'react-dom/server';
// biome-ignore lint/style/noRestrictedImports: Exercise SSR queries through a controlled GraphQL transport.
import { Client, createClient as createUrqlClient, fetchExchange, Provider, SSRData, ssrExchange } from 'urql';
import { createClient } from 'urql/createClient';
import { useBlogCategoryArticlesData } from 'utils/loadMore/useBlogCategoryArticlesData';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { defaultTestDomainConfig } from 'vitest/helpers/mockPublicConfig';

const params = vi.hoisted(() => ({ page: 1, loadMore: 0 }));

vi.mock('utils/queryParams/useCurrentLoadMoreQuery', () => ({ useCurrentLoadMoreQuery: () => params.loadMore }));
vi.mock('utils/queryParams/useCurrentPageQuery', () => ({ useCurrentPageQuery: () => params.page }));
vi.mock('utils/serverSide/getServerSidePropsWrapper', () => ({
    getServerSidePropsWrapper: (callback: unknown) => callback,
}));
vi.mock('urql/createClient', () => ({ createClient: vi.fn() }));
vi.mock('next-translate/loadNamespaces', () => ({
    default: () => Promise.resolve({ __lang: 'en', __namespaces: {} }),
}));

const BLOG_CATEGORY_UUID = 'news';
const OTHER_BLOG_CATEGORY_UUID = 'advice';
const PAGE_SIZE = 6;
const ARTICLES_TOTAL_COUNT = 20;

type ArticlesVariables = { uuid: string; endCursor: string; pageSize: number };

const getArticleEdge = (blogCategoryUuid: string, position: number) => {
    const name = `${blogCategoryUuid} ${position}`;

    return {
        __typename: 'BlogArticleEdge',
        node: {
            __typename: 'BlogArticle',
            uuid: name,
            name,
            link: 'https://test1.example.com/article',
            mainImage: null,
            publishDate: '2026-12-01T00:00:00+00:00',
            perex: null,
            slug: '/article',
            blogCategories: [],
        },
    };
};

const getFirstPosition = (endCursor: string) => (endCursor ? Number(decode(endCursor).split(':')[1]) + 2 : 1);

const getArticleEdges = ({ uuid, endCursor, pageSize }: ArticlesVariables) => {
    const firstPosition = getFirstPosition(endCursor);
    const articlesCount = Math.min(pageSize, ARTICLES_TOTAL_COUNT - firstPosition + 1);

    return Array.from({ length: articlesCount }, (_, index) => getArticleEdge(uuid, firstPosition + index));
};

const getArticleNames = (blogCategoryUuid: string, firstPosition: number, lastPosition: number) =>
    Array.from(
        { length: lastPosition - firstPosition + 1 },
        (_, index) => `${blogCategoryUuid} ${firstPosition + index}`,
    ).join(', ');

const requestedArticles: ArticlesVariables[] = [];

const fetchFromApi: typeof fetch = async (_input, init) => {
    const { operationName, variables } = JSON.parse(init?.body as string);

    if (operationName === 'BlogCategoryArticles') {
        requestedArticles.push(variables);

        return Response.json({
            data: {
                blogCategory: {
                    __typename: 'BlogCategory',
                    blogArticles: {
                        __typename: 'BlogArticleConnection',
                        edges: getArticleEdges(variables),
                        pageInfo: { __typename: 'PageInfo', hasNextPage: true },
                    },
                },
            },
        });
    }

    if (operationName === 'BlogCategoryQuery') {
        return Response.json({ data: { blogCategory: { __typename: 'BlogCategory', uuid: BLOG_CATEGORY_UUID } } });
    }

    return Response.json({ data: {} });
};

const createTestClient = (exchanges: Parameters<typeof createUrqlClient>[0]['exchanges']) =>
    createUrqlClient({
        url: 'https://api.example.com/graphql',
        exchanges: [...exchanges, fetchExchange],
        preferGetMethod: false,
        fetch: fetchFromApi,
    });

const getUrqlStateFromServer = async (query: Record<string, string>): Promise<SSRData> => {
    const ssrCache = ssrExchange({ isClient: false });
    vi.mocked(createClient).mockReturnValue(createTestClient([ssrCache]));

    const result = await getServerSideProps({
        redisClient: undefined,
        domainConfig: defaultTestDomainConfig,
        ssrExchange: ssrCache,
        t: (key: string) => key,
    })({
        req: { url: '/blog-category', headers: {} },
        res: { statusCode: 200, setHeader: vi.fn() },
        query,
        resolvedUrl: '/blog-category',
    });

    return result.props.urqlState;
};

const renderedStates: string[] = [];

const Articles = ({ blogCategoryUuid }: { blogCategoryUuid: string }) => {
    const { blogCategoryArticles, areBlogCategoryArticlesFetching } = useBlogCategoryArticlesData(
        BlogCategoryArticlesDocument,
        blogCategoryUuid,
        ARTICLES_TOTAL_COUNT,
    );
    const articleNames = blogCategoryArticles?.map((edge) => edge?.node?.name).join(', ');
    const state = areBlogCategoryArticlesFetching ? 'skeleton' : (articleNames ?? 'empty');
    renderedStates.push(state);

    return <p>{state}</p>;
};

const withClient = (client: Client, blogCategoryUuid = BLOG_CATEGORY_UUID) => (
    <Provider value={client}>
        <Articles blogCategoryUuid={blogCategoryUuid} />
    </Provider>
);

const createBrowserClient = (initialState: SSRData) =>
    createTestClient([
        cacheExchange({
            keys: {
                BlogCategory: () => null,
                BlogArticle: (data) => data.uuid as string,
                BlogArticleConnection: () => null,
                BlogArticleEdge: () => null,
                PageInfo: () => null,
            },
        }),
        ssrExchange({ isClient: true, initialState }),
    ]);

const hydrateArticles = async (initialState: SSRData) => {
    const serverClient = createTestClient([ssrExchange({ isClient: false, initialState })]);
    const container = document.createElement('div');
    container.innerHTML = renderToString(withClient(serverClient));
    const htmlFromServer = container.textContent;

    const browserClient = createBrowserClient(initialState);
    const { rerender } = render(withClient(browserClient), { container, hydrate: true });
    await act(async () => {
        await Promise.resolve();
    });

    const navigate = (page: number, loadMore: number, blogCategoryUuid?: string) => {
        Object.assign(params, { page, loadMore });
        rerender(withClient(browserClient, blogCategoryUuid));
    };

    return { container, htmlFromServer, navigate };
};

describe('blog category SSR', () => {
    beforeEach(() => {
        requestedArticles.length = 0;
        renderedStates.length = 0;
    });

    test.each<{
        query: Record<string, string>;
        page: number;
        loadMore: number;
        firstArticle: number;
        lastArticle: number;
    }>([
        { query: {}, page: 1, loadMore: 0, firstArticle: 1, lastArticle: 6 },
        { query: { page: '2' }, page: 2, loadMore: 0, firstArticle: 7, lastArticle: 12 },
        { query: { lm: '1' }, page: 1, loadMore: 1, firstArticle: 1, lastArticle: 12 },
    ])(
        'articles for $query are in the HTML from the server and the browser does not request them again',
        async ({ query, page, loadMore, firstArticle, lastArticle }) => {
            Object.assign(params, { page, loadMore });
            const expectedArticles = getArticleNames(BLOG_CATEGORY_UUID, firstArticle, lastArticle);

            const { container, htmlFromServer } = await hydrateArticles(await getUrqlStateFromServer(query));

            expect(htmlFromServer).toBe(expectedArticles);
            expect(container).toHaveTextContent(expectedArticles);
            expect(new Set(renderedStates)).toEqual(new Set([expectedArticles]));
            expect(requestedArticles).toHaveLength(1);
        },
    );

    test('load more, paging and another category display their own articles after the first render', async () => {
        Object.assign(params, { page: 1, loadMore: 0 });
        const { container, navigate } = await hydrateArticles(await getUrqlStateFromServer({}));
        requestedArticles.length = 0;

        navigate(1, 1);
        await waitFor(() => expect(container.textContent).toBe(getArticleNames(BLOG_CATEGORY_UUID, 1, 12)));

        navigate(3, 0);
        await waitFor(() => expect(container.textContent).toBe(getArticleNames(BLOG_CATEGORY_UUID, 13, 18)));

        navigate(1, 0, OTHER_BLOG_CATEGORY_UUID);
        await waitFor(() => expect(container.textContent).toBe(getArticleNames(OTHER_BLOG_CATEGORY_UUID, 1, 6)));

        expect(requestedArticles).toEqual([
            { uuid: BLOG_CATEGORY_UUID, endCursor: getEndCursor(2, 0, PAGE_SIZE), pageSize: PAGE_SIZE },
            { uuid: BLOG_CATEGORY_UUID, endCursor: getEndCursor(3, 0, PAGE_SIZE), pageSize: PAGE_SIZE },
            { uuid: OTHER_BLOG_CATEGORY_UUID, endCursor: '', pageSize: PAGE_SIZE },
        ]);
    });
});
