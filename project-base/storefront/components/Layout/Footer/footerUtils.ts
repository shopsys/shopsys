import { TypeSimpleNotBlogArticleFragment } from 'graphql/requests/articlesInterface/articles/fragments/SimpleNotBlogArticleFragment.generated';
import { useArticlesQuery } from 'graphql/requests/articlesInterface/articles/queries/ArticlesQuery.generated';
import { TypeArticlePlacementTypeEnum } from 'graphql/types';
import { FooterArticle } from 'types/footerArticle';
import useTranslation from 'utils/i18n/useTranslationWrapper';

const FOOTER_PLACEMENTS = [
    TypeArticlePlacementTypeEnum.Footer1,
    TypeArticlePlacementTypeEnum.Footer2,
    TypeArticlePlacementTypeEnum.Footer3,
    TypeArticlePlacementTypeEnum.Footer4,
];

export const useFooterArticles = (): FooterArticle[] => {
    const { t } = useTranslation();
    const [{ data: articlesData }] = useArticlesQuery({ variables: { placement: FOOTER_PLACEMENTS, first: 100 } });

    const articles =
        articlesData?.articles.edges?.flatMap((edge): TypeSimpleNotBlogArticleFragment[] =>
            edge?.node ? [edge.node] : [],
        ) ?? [];

    const getArticlesIn = (placement: TypeArticlePlacementTypeEnum) =>
        articles.filter((article) => article.placement === placement);

    return [
        { key: 'about-cc', title: t('About Shopsys'), items: getArticlesIn(TypeArticlePlacementTypeEnum.Footer1) },
        { key: 'shopping', title: t('Shopping'), items: getArticlesIn(TypeArticlePlacementTypeEnum.Footer2) },
        {
            key: 'after-purchase',
            title: t('After purchase'),
            items: getArticlesIn(TypeArticlePlacementTypeEnum.Footer3),
        },
        { key: 'stores', title: t('Stores'), items: getArticlesIn(TypeArticlePlacementTypeEnum.Footer4) },
    ];
};
