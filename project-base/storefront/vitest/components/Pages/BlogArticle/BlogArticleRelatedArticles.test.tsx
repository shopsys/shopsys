import { act, render, screen } from '@testing-library/react';
import { BlogArticleRelatedArticles } from 'components/Pages/BlogArticle/BlogArticleRelatedArticles';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

type QueryOptions = { variables: { uuid: string }; pause?: boolean };

const relatedBlogArticleUuids: Record<string, string[]> = {
    current: ['newer', 'older'],
    lonely: [],
};

const mockRelatedBlogArticlesQuery = vi.fn();

const createBlogArticle = (uuid: string) => ({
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
});

vi.mock('graphql/requests/articlesInterface/blogArticles/queries/RelatedBlogArticlesQuery.generated', () => ({
    useRelatedBlogArticlesQuery: ({ variables, pause }: QueryOptions) => {
        if (pause) {
            return [{ data: undefined }];
        }

        mockRelatedBlogArticlesQuery(variables.uuid);

        return [
            {
                data: {
                    blogArticle: {
                        relatedBlogArticles: relatedBlogArticleUuids[variables.uuid].map(createBlogArticle),
                    },
                },
            },
        ];
    },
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
    screen.getAllByRole('heading', { level: 3 }).map((articleHeading) => articleHeading.textContent);

describe('BlogArticleRelatedArticles', () => {
    beforeEach(() => {
        vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
        mockRelatedBlogArticlesQuery.mockClear();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    test('loads nothing until the reader gets close to the end of the article', () => {
        render(<BlogArticleRelatedArticles blogArticleUuid="current" />);

        expect(screen.getByRole('heading', { level: 2, name: 'Read next' })).toBeInTheDocument();
        expect(mockRelatedBlogArticlesQuery).not.toHaveBeenCalled();
    });

    test('shows the related articles from the API in their order', () => {
        render(<BlogArticleRelatedArticles blogArticleUuid="current" />);
        scrollNearRelatedArticles();

        expect(mockRelatedBlogArticlesQuery).toHaveBeenCalledWith('current');
        expect(getArticleTitles()).toEqual(['Article newer', 'Article older']);
    });

    test('renders nothing when no other article is available', () => {
        const { container } = render(<BlogArticleRelatedArticles blogArticleUuid="lonely" />);
        scrollNearRelatedArticles();

        expect(container).toBeEmptyDOMElement();
    });
});
