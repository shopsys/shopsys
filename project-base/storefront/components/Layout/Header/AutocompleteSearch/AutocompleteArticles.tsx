import { DocumentIcon } from 'components/Basic/Icon/DocumentIcon';
import { TypeAutocompleteSearchQuery } from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { AutocompleteEntityLink } from './AutocompleteEntityLink';
import { AutocompleteSection } from './AutocompleteSection';

type AutocompleteArticle = TypeAutocompleteSearchQuery['articlesSearch'][number];

type AutocompleteArticlesProps = {
    articles: AutocompleteArticle[];
    onArticleClick: (article: AutocompleteArticle) => void;
};

export const AutocompleteArticles: FC<AutocompleteArticlesProps> = ({ articles, onArticleClick }) => {
    const { t } = useTranslation();

    if (!articles.length) {
        return null;
    }

    return (
        <AutocompleteSection title={t('Articles')} variant="entities">
            {articles.map((article) => (
                <AutocompleteEntityLink
                    key={article.slug}
                    isPhoto
                    fallback={<DocumentIcon className="size-4" />}
                    href={article.slug}
                    image={article.__typename === 'BlogArticle' ? article.mainImage : null}
                    name={article.name}
                    type={article.__typename === 'ArticleSite' ? 'article' : 'blogArticle'}
                    onClick={() => onArticleClick(article)}
                />
            ))}
        </AutocompleteSection>
    );
};
