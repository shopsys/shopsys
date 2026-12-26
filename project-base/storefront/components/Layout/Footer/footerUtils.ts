import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeSimpleNotBlogArticleFragment } from 'graphql/requests/articlesInterface/articles/fragments/SimpleNotBlogArticleFragment.generated';
import { useArticlesQuery } from 'graphql/requests/articlesInterface/articles/queries/ArticlesQuery.generated';
import { useFaqCountQuery } from 'graphql/requests/faq/queries/FaqCountQuery.generated';
import { TypeArticlePlacementTypeEnum } from 'graphql/types';
import { FooterArticle, FooterLink } from 'types/footerArticle';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';

export const useFooterArticles = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [{ data: faqData }] = useFaqCountQuery();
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

    const shoppingLinks = getFooterLinksByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer2);

    if (faqData?.faqItems.totalCount) {
        shoppingLinks.unshift({
            key: 'faq',
            name: t('Questions and answers'),
            href: getInternationalizedStaticUrl('/faq', url),
            skeletonType: 'article',
        });
    }

    const footerArticles: FooterArticle[] = [
        {
            key: 'about-cc',
            title: t('About Shopsys'),
            items: getFooterLinksByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer1),
        },
        {
            key: 'about-shopping',
            title: t('About shopping'),
            items: shoppingLinks,
        },
        {
            key: 'e-shop',
            title: t('E-shop'),
            items: getFooterLinksByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer3),
        },
        {
            key: 'stores',
            title: t('Stores'),
            items: getFooterLinksByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer4),
        },
    ];

    return footerArticles.filter((group) => group.items.length > 0);
};

const getFooterLinksByPlacement = (
    array: ({ node: TypeSimpleNotBlogArticleFragment | null } | null)[] | undefined | null,
    placement: TypeArticlePlacementTypeEnum,
): FooterLink[] =>
    array?.flatMap((edge): FooterLink[] => {
        const article = edge?.node;

        if (article?.placement !== placement) {
            return [];
        }

        // ArticleLink may target any page and needs friendly URL resolution.
        const isArticleSite = article.__typename === 'ArticleSite';

        return [
            {
                key: article.uuid,
                name: article.name,
                external: article.external,
                href: isArticleSite ? article.slug : article.url,
                type: isArticleSite ? 'article' : undefined,
                skeletonType: isArticleSite ? 'article' : undefined,
            },
        ];
    }) ?? [];
