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
        <div
            className="rounded-card bg-background-more flex flex-col gap-4 p-5"
            data-tid={TIDs.blog_article_author_box}
        >
            <span className="h5">{t('Author of the article')}</span>

            <div className="flex items-start gap-4">
                {author.mainImage ? (
                    <Image
                        alt={getImageAlt(author.mainImage.name, author.name)}
                        className="size-16 shrink-0 rounded-full object-cover"
                        height={64}
                        src={author.mainImage.url}
                        width={64}
                    />
                ) : (
                    <UserIcon className="bg-background-more text-text-less size-16 shrink-0 rounded-full p-3" />
                )}

                <div className="flex flex-col gap-1">
                    <span className="font-semibold">{author.name}</span>
                    {!!author.jobTitle && <span className="text-text-less text-sm">{author.jobTitle}</span>}
                    {!!author.description && <p className="mt-1 text-sm whitespace-pre-line">{author.description}</p>}
                </div>
            </div>
        </div>
    );
};
