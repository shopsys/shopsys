import { ArticleDate } from 'components/Basic/ArticleDate/ArticleDate';
import { Flag } from 'components/Basic/Flag/Flag';
import { Image } from 'components/Basic/Image/Image';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { TIDs } from 'cypress/tids';
import { TypeListedBlogArticleFragment } from 'graphql/requests/articlesInterface/blogArticles/fragments/ListedBlogArticleFragment.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getImageAlt } from 'utils/imageAltText';
import { ArticleLink } from './BlogPreviewElements';

type MainProps = {
    articles: TypeListedBlogArticleFragment[];
    isPlaceholder?: boolean;
};

export const BlogPreviewMain: FC<MainProps> = ({ articles, isPlaceholder = false }) => {
    const { t } = useTranslation();

    return (
        <>
            {articles.map((article) => (
                <ArticleLink
                    preventRedirectOnTextSelection
                    ariaLabel={t('Go to article page of {{ articleName }}', {
                        ns: 'accessibility',
                        articleName: article.name,
                    })}
                    className="group flex max-w-80 snap-start flex-col gap-5 select-text xl:min-w-0 xl:flex-1"
                    draggable={false}
                    href={article.link}
                    key={article.uuid}
                    title={t('Blog article')}
                >
                    <div className="rounded-card relative aspect-video overflow-hidden xl:aspect-16/11">
                        <Image
                            fill
                            alt={getImageAlt(article.mainImage?.name, article.name)}
                            className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                            sizes="(max-width: 600px) 52vw, (max-width: 768px) 35vw, (max-width: 1024px) 28vw, 320px"
                            src={article.mainImage?.url}
                            tid={TIDs.blog_preview_image}
                        />
                    </div>

                    <div className="flex flex-col items-start gap-2.5">
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2 whitespace-nowrap">
                            {isPlaceholder ? (
                                <>
                                    <Skeleton className="mr-6 h-5 w-20" />
                                    <Skeleton className="h-5 w-32" />
                                </>
                            ) : (
                                <>
                                    <ArticleDate
                                        className="mr-3.5 text-neutral-300!"
                                        date={article.publishDate}
                                        tid={TIDs.blog_article_publication_date}
                                    />

                                    {article.blogCategories.map((blogPreviewCategory) => {
                                        if (!blogPreviewCategory.parent) {
                                            return null;
                                        }

                                        return (
                                            <Flag key={blogPreviewCategory.uuid} type="blog">
                                                {blogPreviewCategory.name}
                                            </Flag>
                                        );
                                    })}
                                </>
                            )}
                        </div>

                        <h3 className="h4 text-text-inverted">
                            <span className="rounded-detail group-focus-visible:bg-focus-background group-focus-visible:text-text-default! -mx-1 box-decoration-clone px-1 group-hover:underline">
                                {article.name}
                            </span>
                        </h3>

                        <p className="text-text-inverted font-normal">{article.perex}</p>
                    </div>
                </ArticleLink>
            ))}
        </>
    );
};
