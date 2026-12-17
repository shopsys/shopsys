import { renderHook } from '@testing-library/react';
import { useFooterArticles } from 'components/Layout/Footer/footerUtils';
import { TypeArticlePlacementTypeEnum } from 'graphql/types';
import { expect, test, vi } from 'vitest';

const state = vi.hoisted(() => ({ hasVisibleFaqItems: false }));
const links = [
    'https://SHOP.example:443/sk/otazky-a-odpovede/',
    '/otazky-a-odpovede?ref=footer',
    '/sk/otazky-a-odpovede#returns',
    'https://other.example/sk/otazky-a-odpovede',
    '/sk/contact',
];

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://shop.example/sk' }),
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/staticUrls/getInternationalizedStaticUrl', () => ({
    getInternationalizedStaticUrl: () => '/otazky-a-odpovede',
}));
vi.mock('graphql/requests/articlesInterface/articles/queries/ArticlesQuery.generated', () => ({
    useArticlesQuery: () => [
        {
            data: {
                ...state,
                articles: {
                    edges: links.map((url, i) => ({
                        node: {
                            __typename: 'ArticleLink',
                            url,
                            name: url,
                            placement:
                                i < 3 ? TypeArticlePlacementTypeEnum.Footer1 : TypeArticlePlacementTypeEnum.Footer2,
                        },
                    })),
                },
            },
        },
    ],
}));

test('hides local FAQ links on an empty domain and restores them on publication', () => {
    const { result, rerender } = renderHook(useFooterArticles);
    expect(result.current.map((group) => group.items.map((item) => item.name))).toEqual([links.slice(3)]);
    state.hasVisibleFaqItems = true;
    rerender();
    expect(result.current.map((group) => group.items.map((item) => item.name))).toEqual([
        links.slice(0, 3),
        links.slice(3),
    ]);
});
