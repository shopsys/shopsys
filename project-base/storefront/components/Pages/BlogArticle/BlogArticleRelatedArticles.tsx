import { SkeletonModuleRelatedBlogArticles } from 'components/Blocks/Skeleton/SkeletonModuleRelatedBlogArticles';
import { BlogArticleRelatedArticleCard } from 'components/Pages/BlogArticle/BlogArticleRelatedArticleCard';
import { useRelatedBlogArticlesQuery } from 'graphql/requests/articlesInterface/blogArticles/queries/RelatedBlogArticlesQuery.generated';
import { useRef } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useIntersectionObserver } from 'utils/ui/useIntersectionObserver';

// the API always recommends two articles, the skeleton keeps the same layout until they load
const RELATED_ARTICLES_COUNT = 2;
// most readers never reach the end of an article, so nothing loads until the section is this close to the screen;
// the large top margin counts the section above the screen too, so a jump to the end of the page loads it
const PRELOAD_ROOT_MARGIN = '100000px 0px 600px 0px';

type BlogArticleRelatedArticlesProps = {
    blogArticleUuid: string;
};

/**
 * Recommends the articles the API picks as the closest by publish date, loaded only when the reader gets close
 * to the end of the article.
 */
export const BlogArticleRelatedArticles: FC<BlogArticleRelatedArticlesProps> = ({ blogArticleUuid }) => {
    const { t } = useTranslation();
    const sectionRef = useRef<HTMLElement>(null);
    const { isIntersecting: hasApproachedViewport } = useIntersectionObserver({
        ref: sectionRef,
        rootMargin: PRELOAD_ROOT_MARGIN,
        observeOnce: true,
    });
    const [{ data: relatedBlogArticlesData }] = useRelatedBlogArticlesQuery({
        variables: { uuid: blogArticleUuid },
        pause: !hasApproachedViewport,
    });
    const relatedBlogArticles = relatedBlogArticlesData?.blogArticle?.relatedBlogArticles;

    if (relatedBlogArticles?.length === 0) {
        return null;
    }

    return (
        <section ref={sectionRef} className="flex flex-col gap-5 border-border-less border-t pt-8">
            <h2 className="h3 mb-0">{t('Read next')}</h2>

            {relatedBlogArticles ? (
                <ul className="grid gap-5 md:grid-cols-2">
                    {relatedBlogArticles.map((relatedBlogArticle) => (
                        <li key={relatedBlogArticle.uuid}>
                            <BlogArticleRelatedArticleCard blogArticle={relatedBlogArticle} />
                        </li>
                    ))}
                </ul>
            ) : (
                <SkeletonModuleRelatedBlogArticles count={RELATED_ARTICLES_COUNT} />
            )}
        </section>
    );
};
