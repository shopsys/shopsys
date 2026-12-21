import { DocumentIcon } from 'components/Basic/Icon/DocumentIcon';
import { TypeAutocompleteSearchQuery } from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { AutocompleteEntityLink } from './AutocompleteEntityLink';
import { AutocompleteSection } from './AutocompleteSection';

type AutocompleteArticle = TypeAutocompleteSearchQuery['articlesSearch'][number];

type AutocompleteArticlesProps = {
    articles: AutocompleteArticle[];
    searchQuery: string;
    onArticleClick: (article: AutocompleteArticle) => void;
};

export const AutocompleteArticles: FC<AutocompleteArticlesProps> = ({ articles, searchQuery, onArticleClick }) => {
    const { t } = useTranslation();

    if (!articles.length) {
        return null;
    }

    return (
        <AutocompleteSection title={t('Articles')} variant="chips">
            {articles.map((article) => (
                <AutocompleteEntityLink
                    key={article.slug}
                    Icon={DocumentIcon}
                    href={article.slug}
                    name={article.name}
                    searchQuery={searchQuery}
                    type={article.__typename === 'ArticleSite' ? 'article' : 'blogArticle'}
                    onClick={() => onArticleClick(article)}
                />
            ))}
        </AutocompleteSection>
    );
};
