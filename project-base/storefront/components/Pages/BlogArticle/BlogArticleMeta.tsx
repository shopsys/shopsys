import { ArticleDate } from 'components/Basic/ArticleDate/ArticleDate';
import { ArticleReadingTime } from 'components/Basic/ArticleReadingTime/ArticleReadingTime';
import { TIDs } from 'cypress/tids';

type BlogArticleMetaProps = {
    publishDate?: string | null;
    readingTime: number;
};

export const BlogArticleMeta: FC<BlogArticleMetaProps> = ({ publishDate, readingTime }) => {
    const hasDateAndReadingTime = !!publishDate && readingTime > 0;

    return (
        <div className="flex flex-wrap items-center gap-x-1.5">
            <ArticleDate date={publishDate} tid={TIDs.blog_article_publication_date} />

            {hasDateAndReadingTime && (
                <span aria-hidden className="text-text-less text-sm">
                    ·
                </span>
            )}

            <ArticleReadingTime hasIcon={false} readingTime={readingTime} />
        </div>
    );
};
