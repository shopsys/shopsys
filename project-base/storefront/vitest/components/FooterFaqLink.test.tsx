import { render, renderHook, screen } from '@testing-library/react';
import { FooterMenuLinks } from 'components/Layout/Footer/FooterMenuLinks';
import { useFooterArticles } from 'components/Layout/Footer/footerUtils';
import { TypeArticlePlacementTypeEnum } from 'graphql/types';
import { expect, test, vi } from 'vitest';

const state = vi.hoisted(() => ({ totalCount: 0, withArticle: false }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://shop.example/sk' }),
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('config/staticRewritePaths', () => ({
    STATIC_REWRITE_PATHS: { 'https://shop.example/sk': { '/faq': '/otazky-a-odpovede' } },
}));
vi.mock('graphql/requests/faq/queries/FaqCountQuery.generated', () => ({
    useFaqCountQuery: () => [{ data: { faqItems: state } }],
}));

vi.mock('graphql/requests/articlesInterface/articles/queries/ArticlesQuery.generated', () => ({
    useArticlesQuery: () => {
        const node = {
            __typename: 'ArticleSite',
            uuid: 'delivery',
            placement: TypeArticlePlacementTypeEnum.Footer2,
            name: 'Delivery',
            slug: '/delivery',
            external: false,
        };

        return [{ data: { articles: { edges: state.withArticle ? [{ node }] : [] } } }];
    },
}));

test('shows the shopping column for published questions even without articles', () => {
    state.totalCount = 0;
    state.withArticle = false;
    const { result, rerender } = renderHook(useFooterArticles);
    expect(result.current).toEqual([]);

    state.totalCount = 1;
    rerender();
    expect(result.current).toMatchObject([
        { title: 'About shopping', items: [{ href: '/otazky-a-odpovede', skeletonType: 'article' }] },
    ]);
});

test('puts the localized FAQ link before shopping articles', () => {
    state.totalCount = 1;
    state.withArticle = true;
    const { result } = renderHook(useFooterArticles);
    render(
        <ul>
            <FooterMenuLinks items={result.current[0].items} />
        </ul>,
    );

    const faq = screen.getByRole('link', { name: 'Questions and answers' });
    expect(faq).toHaveAttribute('href', '/otazky-a-odpovede');
    expect(faq).toAppearBefore(screen.getByRole('link', { name: 'Delivery' }));
});
