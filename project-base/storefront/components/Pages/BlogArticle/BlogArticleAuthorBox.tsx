import { UserIcon } from 'components/Basic/Icon/UserIcon';
import { Image } from 'components/Basic/Image/Image';
import { TIDs } from 'cypress/tids';
import { TypeBlogArticleAuthorFragment } from 'graphql/requests/articlesInterface/blogArticles/fragments/BlogArticleAuthorFragment.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getImageAlt } from 'utils/imageAltText';

type BlogArticleAuthorBoxProps = {
    author: TypeBlogArticleAuthorFragment;
};

export const BlogArticleAuthorBox: FC<BlogArticleAuthorBoxProps> = ({ author }) => {
    const { t } = useTranslation();

    return (
        <section
            aria-label={t('Author of the article')}
            className="flex items-start gap-5 border-border-less border-t pt-8 md:items-center"
            data-tid={TIDs.blog_article_author_box}
        >
            {author.mainImage ? (
                <Image
                    alt={getImageAlt(author.mainImage.name, author.name)}
                    className="size-20 shrink-0 rounded-full object-cover"
                    height={80}
                    src={author.mainImage.url}
                    width={80}
                />
            ) : (
                <UserIcon className="size-20 shrink-0 rounded-full bg-background-more p-4 text-text-less" />
            )}

            <div className="flex flex-col gap-1">
                <span className="font-bold text-xl">{author.name}</span>
                {!!author.jobTitle && <span className="text-md text-text-less">{author.jobTitle}</span>}
                {!!author.description && <p className="mt-2 whitespace-pre-line text-md">{author.description}</p>}
            </div>
        </section>
    );
};
