import { TypeSimpleNotBlogArticleFragment } from 'graphql/requests/articlesInterface/articles/fragments/SimpleNotBlogArticleFragment.generated';
import { useArticlesQuery } from 'graphql/requests/articlesInterface/articles/queries/ArticlesQuery.generated';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { TypeArticlePlacementTypeEnum } from 'graphql/types';
import { FooterArticle } from 'types/footerArticle';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const useSocialNetworkLinks = () => {
    const [{ data: settingsData }] = useSettingsQuery();

    return settingsData?.settings?.socialNetworkLinks ?? [];
};

export const useFooterArticles = () => {
    const { t } = useTranslation();
    const [{ data: articlesData }] = useArticlesQuery({
        variables: {
            placement: [
                TypeArticlePlacementTypeEnum.Footer1,
                TypeArticlePlacementTypeEnum.Footer2,
                TypeArticlePlacementTypeEnum.Footer3,
                TypeArticlePlacementTypeEnum.Footer4,
            ],
            first: 100,
        },
    });

    const footerArticles: FooterArticle[] = [
        {
            key: 'about-cc',
            title: t('About Shopsys'),
            items: filterArticlesByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer1),
        },
        {
            key: 'about-shopping',
            title: t('About shopping'),
            items: filterArticlesByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer2),
        },
        {
            key: 'e-shop',
            title: t('E-shop'),
            items: filterArticlesByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer3),
        },
        {
            key: 'stores',
            title: t('Stores'),
            items: filterArticlesByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer4),
        },
    ];

    return footerArticles;
};

const filterArticlesByPlacement = (
    array: ({ node: TypeSimpleNotBlogArticleFragment | null } | null)[] | undefined | null,
    placement: TypeArticlePlacementTypeEnum,
): TypeSimpleNotBlogArticleFragment[] =>
    array?.reduce(
        (prev, current) => (current?.node?.placement === placement ? [...prev, current.node] : prev),
        [] as TypeSimpleNotBlogArticleFragment[],
    ) ?? [];
