import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeSimpleNotBlogArticleFragment } from 'graphql/requests/articlesInterface/articles/fragments/SimpleNotBlogArticleFragment.generated';
import { useArticlesQuery } from 'graphql/requests/articlesInterface/articles/queries/ArticlesQuery.generated';
import { TypeArticlePlacementTypeEnum } from 'graphql/types';
import { FooterArticle } from 'types/footerArticle';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';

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

    const { url } = useDomainConfig();
    const faqPath = getInternationalizedStaticUrl('/faq', url);
    const faqUrl = new URL(url.replace(/\/$/, '') + faqPath);
    const edges = articlesData?.articles.edges?.filter((edge) => {
        const article = edge?.node;
        return (
            articlesData.hasVisibleFaqItems ||
            article?.__typename !== 'ArticleLink' ||
            !isFaqLink(article.url, faqUrl, faqPath)
        );
    });

    const footerArticles: FooterArticle[] = [
        {
            key: 'about-cc',
            title: t('About Shopsys'),
            items: filterArticlesByPlacement(edges, TypeArticlePlacementTypeEnum.Footer1),
        },
        {
            key: 'about-shopping',
            title: t('About shopping'),
            items: filterArticlesByPlacement(edges, TypeArticlePlacementTypeEnum.Footer2),
        },
        {
            key: 'e-shop',
            title: t('E-shop'),
            items: filterArticlesByPlacement(edges, TypeArticlePlacementTypeEnum.Footer3),
        },
        {
            key: 'stores',
            title: t('Stores'),
            items: filterArticlesByPlacement(edges, TypeArticlePlacementTypeEnum.Footer4),
        },
    ];

    return footerArticles.filter((group) => group.items.length > 0);
};

const filterArticlesByPlacement = (
    array: ({ node: TypeSimpleNotBlogArticleFragment | null } | null)[] | undefined | null,
    placement: TypeArticlePlacementTypeEnum,
): TypeSimpleNotBlogArticleFragment[] =>
    array?.reduce(
        (prev, current) => (current?.node?.placement === placement ? [...prev, current.node] : prev),
        [] as TypeSimpleNotBlogArticleFragment[],
    ) ?? [];

const isFaqLink = (href: string, faqUrl: URL, localizedPath: string): boolean => {
    if (!URL.canParse(href, faqUrl.origin)) {
        return false;
    }

    const target = new URL(href, faqUrl.origin);
    const path = target.pathname.replace(/\/$/, '');
    return (
        target.origin === faqUrl.origin &&
        (path === faqUrl.pathname || (href.startsWith('/') && path === localizedPath))
    );
};
