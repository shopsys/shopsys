import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { ArrowSecondaryIcon } from 'components/Basic/Icon/ArrowSecondaryIcon';
import { SkeletonModuleRelatedBlogArticles } from 'components/Blocks/Skeleton/SkeletonModuleRelatedBlogArticles';
import { BlogArticleRelatedArticleCard } from 'components/Pages/BlogArticle/BlogArticleRelatedArticleCard';
import { useAdjacentBlogArticlesQuery } from 'graphql/requests/articlesInterface/blogArticles/queries/AdjacentBlogArticlesQuery.generated';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { useRef } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useIntersectionObserver } from 'utils/ui/useIntersectionObserver';

// the newer and the older article, or the link to the blog in place of a missing one
const RELATED_ARTICLES_COUNT = 2;
// most readers never reach the end of an article, so nothing loads until the section is this close to the screen;
// the large top margin counts the section above the screen too, so a jump to the end of the page loads it
const PRELOAD_ROOT_MARGIN = '100000px 0px 600px 0px';

type BlogArticleRelatedArticlesProps = {
    blogArticleUuid: string;
};

/**
 * Recommends the newer and the older article next to this one with the same main blog category, loaded only when
 * the reader gets close to the end of the article. A missing one is replaced by a link to all blog articles.
 * The section is hidden when the request fails or the current article is not found.
 */
export const BlogArticleRelatedArticles: FC<BlogArticleRelatedArticlesProps> = ({ blogArticleUuid }) => {
    const { t } = useTranslation();
    const sectionRef = useRef<HTMLElement>(null);
    const { isIntersecting: hasApproachedViewport } = useIntersectionObserver({
        ref: sectionRef,
        rootMargin: PRELOAD_ROOT_MARGIN,
        observeOnce: true,
    });
    const [{ data: adjacentBlogArticlesData, fetching: areRelatedArticlesFetching }] = useAdjacentBlogArticlesQuery({
        variables: { uuid: blogArticleUuid },
        pause: !hasApproachedViewport,
    });
    const [{ data: settingsData }] = useSettingsQuery({ requestPolicy: 'cache-only' });
    const blogUrl = settingsData?.settings?.mainBlogCategoryData.mainBlogCategoryUrl;
    const adjacentBlogArticles = adjacentBlogArticlesData?.blogArticle;
    const relatedBlogArticles = adjacentBlogArticles
        ? [adjacentBlogArticles.nextBlogArticle, adjacentBlogArticles.previousBlogArticle].filter(
              (blogArticle) => blogArticle !== null,
          )
        : undefined;
    const isBlogLinkShown = !!blogUrl && !!relatedBlogArticles && relatedBlogArticles.length < RELATED_ARTICLES_COUNT;
    const hasLoadedWithoutArticle = hasApproachedViewport && !areRelatedArticlesFetching && !relatedBlogArticles;
    const hasNothingToRecommend = relatedBlogArticles?.length === 0 && !isBlogLinkShown;

    if (hasLoadedWithoutArticle || hasNothingToRecommend) {
        return null;
    }

    return (
        <section ref={sectionRef} className="border-border-less flex flex-col gap-5 border-t pt-8">
            <h2 className="h3 mb-0">{t('Read next')}</h2>

            {relatedBlogArticles ? (
                <ul className="grid gap-5 md:grid-cols-2">
                    {relatedBlogArticles.map((relatedBlogArticle) => (
                        <li key={relatedBlogArticle.uuid}>
                            <BlogArticleRelatedArticleCard blogArticle={relatedBlogArticle} />
                        </li>
                    ))}

                    {isBlogLinkShown && (
                        <li>
                            <ExtendedNextLink
                                className="group border-border-less font-secondary text-text-default hover:text-text-default flex h-full min-h-24 items-center justify-center gap-2 rounded-xl border p-5 font-semibold no-underline hover:no-underline"
                                href={blogUrl}
                                type="blogCategory"
                            >
                                {t('All articles')}
                                <ArrowSecondaryIcon className="size-3 -rotate-90 transition-transform group-hover:translate-x-0.5" />
                            </ExtendedNextLink>
                        </li>
                    )}
                </ul>
            ) : (
                areRelatedArticlesFetching && <SkeletonModuleRelatedBlogArticles count={RELATED_ARTICLES_COUNT} />
            )}
        </section>
    );
};
