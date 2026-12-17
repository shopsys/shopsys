import { ArticleDate } from 'components/Basic/ArticleDate/ArticleDate';
import { ArticleReadingTime } from 'components/Basic/ArticleReadingTime/ArticleReadingTime';
import { UserIcon } from 'components/Basic/Icon/UserIcon';
import { Image } from 'components/Basic/Image/Image';
import { TIDs } from 'cypress/tids';
import { TypeBlogArticleDetailFragment } from 'graphql/requests/articlesInterface/blogArticles/fragments/BlogArticleDetailFragment.generated';
import { getImageAlt } from 'utils/imageAltText';

type BlogArticleBylineProps = {
    blogArticle: TypeBlogArticleDetailFragment;
};

export const BlogArticleByline: FC<BlogArticleBylineProps> = ({ blogArticle }) => {
    const { author, publishDate, readingTime } = blogArticle;
    const hasDateAndReadingTime = !!publishDate && readingTime > 0;

    return (
        <div className="flex items-center gap-3">
            {author &&
                (author.mainImage ? (
                    <Image
                        alt={getImageAlt(author.mainImage.name, author.name)}
                        className="size-10 shrink-0 rounded-full object-cover"
                        height={40}
                        src={author.mainImage.url}
                        width={40}
                    />
                ) : (
                    <UserIcon className="size-10 shrink-0 rounded-full bg-background-more p-2 text-text-less" />
                ))}

            <div className="flex flex-col">
                {author && (
                    <span className="font-semibold text-sm" data-tid={TIDs.blog_article_author}>
                        {author.name}
                    </span>
                )}

                <div className="flex flex-wrap items-center gap-x-1.5">
                    <ArticleDate date={publishDate} tid={TIDs.blog_article_publication_date} />
                    {hasDateAndReadingTime && (
                        <span aria-hidden className="text-sm text-text-less">
                            ·
                        </span>
                    )}
                    <ArticleReadingTime hasIcon={false} readingTime={readingTime} />
                </div>
            </div>
        </div>
    );
};
