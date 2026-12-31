import { act, render, screen } from '@testing-library/react';
import { BlogArticleRelatedArticles } from 'components/Pages/BlogArticle/BlogArticleRelatedArticles';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

type QueryOptions = { variables: { uuid: string }; pause?: boolean };

const BLOG_URL = '/blog';

const adjacentBlogArticleUuids: Record<string, { previous: string | null; next: string | null }> = {
    current: { previous: 'older', next: 'newer' },
    newest: { previous: 'older', next: null },
    lonely: { previous: null, next: null },
};

const mockAdjacentBlogArticlesQuery = vi.fn();
let mockBlogUrl: string | null = BLOG_URL;
let adjacentBlogArticlesQueryState: 'success' | 'loading' | 'error' | 'articleNotFound' = 'success';

const createBlogArticle = (uuid: string | null) =>
    uuid === null
        ? null
        : {
              __typename: 'BlogArticle',
              uuid,
              name: `Article ${uuid}`,
              link: `/${uuid}`,
              mainImage: null,
              publishDate: '2026-12-10T00:00:00+00:00',
              perex: null,
              readingTime: 2,
              slug: uuid,
              blogCategories: [],
          };

vi.mock('graphql/requests/articlesInterface/blogArticles/queries/AdjacentBlogArticlesQuery.generated', () => ({
    useAdjacentBlogArticlesQuery: ({ variables, pause }: QueryOptions) => {
        if (pause) {
            return [{ data: undefined, fetching: false }];
        }

        mockAdjacentBlogArticlesQuery(variables.uuid);

        if (adjacentBlogArticlesQueryState === 'loading') {
            return [{ data: undefined, fetching: true }];
        }

        if (adjacentBlogArticlesQueryState === 'error') {
            return [{ data: undefined, fetching: false, error: new Error('Request failed') }];
        }

        if (adjacentBlogArticlesQueryState === 'articleNotFound') {
            return [{ data: { blogArticle: null }, fetching: false }];
        }

        return [
            {
                fetching: false,
                data: {
                    blogArticle: {
                        previousBlogArticle: createBlogArticle(adjacentBlogArticleUuids[variables.uuid].previous),
                        nextBlogArticle: createBlogArticle(adjacentBlogArticleUuids[variables.uuid].next),
                    },
                },
            },
        ];
    },
}));

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: { settings: { mainBlogCategoryData: { mainBlogCategoryUrl: mockBlogUrl } } } }],
}));

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ children, href }: { children: ReactNode; href: string }) => <a href={href}>{children}</a>,
}));

vi.mock('components/Basic/Image/Image', () => ({
    Image: () => null,
}));

vi.mock('components/Pages/BlogArticle/BlogArticleMeta', () => ({
    BlogArticleMeta: () => null,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string) => key,
    }),
}));

let reportIntersection: (isIntersecting: boolean) => void;

class MockIntersectionObserver {
    constructor(callback: (entries: { isIntersecting: boolean }[], observer: MockIntersectionObserver) => void) {
        reportIntersection = (isIntersecting) => callback([{ isIntersecting }], this);
    }

    observe = vi.fn();
    disconnect = vi.fn();
}

const scrollNearRelatedArticles = () => act(() => reportIntersection(true));

const getArticleTitles = () =>
    screen.queryAllByRole('heading', { level: 3 }).map((articleHeading) => articleHeading.textContent);

describe('BlogArticleRelatedArticles', () => {
    beforeEach(() => {
        vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
        mockAdjacentBlogArticlesQuery.mockClear();
        mockBlogUrl = BLOG_URL;
        adjacentBlogArticlesQueryState = 'success';
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    test('loads nothing until the reader gets close to the end of the article', () => {
        render(<BlogArticleRelatedArticles blogArticleUuid="current" />);

        expect(screen.getByRole('heading', { level: 2, name: 'Read next' })).toBeInTheDocument();
        expect(mockAdjacentBlogArticlesQuery).not.toHaveBeenCalled();
        expect(screen.queryAllByRole('status')).toHaveLength(0);
    });

    test('shows a skeleton while the articles are loading', () => {
        adjacentBlogArticlesQueryState = 'loading';
        render(<BlogArticleRelatedArticles blogArticleUuid="current" />);
        scrollNearRelatedArticles();

        expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
    });

    test('shows the newer article first and the older one second', () => {
        render(<BlogArticleRelatedArticles blogArticleUuid="current" />);
        scrollNearRelatedArticles();

        expect(mockAdjacentBlogArticlesQuery).toHaveBeenCalledWith('current');
        expect(getArticleTitles()).toEqual(['Article newer', 'Article older']);
        expect(screen.queryByRole('link', { name: 'All articles' })).not.toBeInTheDocument();
    });

    test('replaces a missing article by a link to all blog articles', () => {
        render(<BlogArticleRelatedArticles blogArticleUuid="newest" />);
        scrollNearRelatedArticles();

        expect(getArticleTitles()).toEqual(['Article older']);
        expect(screen.getByRole('link', { name: 'All articles' })).toHaveAttribute('href', BLOG_URL);
    });

    test('links only to all blog articles when no other article is available', () => {
        render(<BlogArticleRelatedArticles blogArticleUuid="lonely" />);
        scrollNearRelatedArticles();

        expect(getArticleTitles()).toEqual([]);
        expect(screen.getByRole('link', { name: 'All articles' })).toHaveAttribute('href', BLOG_URL);
    });

    test('renders nothing when no other article and no blog link are available', () => {
        mockBlogUrl = null;
        const { container } = render(<BlogArticleRelatedArticles blogArticleUuid="lonely" />);
        scrollNearRelatedArticles();

        expect(container).toBeEmptyDOMElement();
    });

    test('hides the section when the request fails', () => {
        adjacentBlogArticlesQueryState = 'error';
        const { container } = render(<BlogArticleRelatedArticles blogArticleUuid="current" />);
        scrollNearRelatedArticles();

        expect(mockAdjacentBlogArticlesQuery).toHaveBeenCalledWith('current');
        expect(container).toBeEmptyDOMElement();
    });

    test('hides the section when the request returns no article', () => {
        adjacentBlogArticlesQueryState = 'articleNotFound';
        const { container } = render(<BlogArticleRelatedArticles blogArticleUuid="current" />);
        scrollNearRelatedArticles();

        expect(mockAdjacentBlogArticlesQuery).toHaveBeenCalledWith('current');
        expect(container).toBeEmptyDOMElement();
    });
});
