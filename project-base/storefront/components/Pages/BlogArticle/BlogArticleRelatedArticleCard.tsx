import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { BlogArticleMeta } from 'components/Pages/BlogArticle/BlogArticleMeta';
import { TypeListedBlogArticleFragment } from 'graphql/requests/articlesInterface/blogArticles/fragments/ListedBlogArticleFragment.generated';
import { getImageAlt } from 'utils/imageAltText';

type BlogArticleRelatedArticleCardProps = {
    blogArticle: TypeListedBlogArticleFragment;
};

export const BlogArticleRelatedArticleCard: FC<BlogArticleRelatedArticleCardProps> = ({ blogArticle }) => (
    <ExtendedNextLink
        className="group flex h-full items-start gap-4 rounded-xl text-text-default no-underline hover:text-text-default hover:no-underline md:flex-col md:items-stretch"
        href={blogArticle.link}
        type="blogArticle"
    >
        <div className="w-28 shrink-0 overflow-hidden rounded-xl md:w-full">
            <Image
                alt={getImageAlt(blogArticle.mainImage?.name, blogArticle.name)}
                className="aspect-[510/351] w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                height={351}
                sizes="(max-width: 767px) 112px, (max-width: 1239px) 50vw, 410px"
                src={blogArticle.mainImage?.url}
                width={510}
            />
        </div>

        <div className="flex min-w-0 flex-col gap-1 md:gap-2">
            <BlogArticleMeta publishDate={blogArticle.publishDate} readingTime={blogArticle.readingTime} />

            <h3 className="h4 mb-0 group-hover:underline">{blogArticle.name}</h3>

            {!!blogArticle.perex && <p className="mb-0 line-clamp-2 text-md max-md:text-sm">{blogArticle.perex}</p>}
        </div>
    </ExtendedNextLink>
);
