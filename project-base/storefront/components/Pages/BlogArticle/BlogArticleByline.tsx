import { UserIcon } from 'components/Basic/Icon/UserIcon';
import { Image } from 'components/Basic/Image/Image';
import { BlogArticleMeta } from 'components/Pages/BlogArticle/BlogArticleMeta';
import { TIDs } from 'cypress/tids';
import { TypeBlogArticleDetailFragment } from 'graphql/requests/articlesInterface/blogArticles/fragments/BlogArticleDetailFragment.generated';
import { getImageAlt } from 'utils/imageAltText';

type BlogArticleBylineProps = {
    blogArticle: TypeBlogArticleDetailFragment;
};

export const BlogArticleByline: FC<BlogArticleBylineProps> = ({ blogArticle }) => {
    const { author, publishDate, readingTime } = blogArticle;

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
                    <UserIcon className="bg-background-more text-text-less size-10 shrink-0 rounded-full p-2" />
                ))}

            <div className="flex flex-col">
                {author && (
                    <span className="text-sm font-semibold" data-tid={TIDs.blog_article_author}>
                        {author.name}
                    </span>
                )}

                <BlogArticleMeta publishDate={publishDate} readingTime={readingTime} />
            </div>
        </div>
    );
};
