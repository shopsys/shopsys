import { SimpleNavigation } from 'components/Blocks/SimpleNavigation/SimpleNavigation';
import { Webline } from 'components/Layout/Webline/Webline';
import { TypeSearchQuery } from 'graphql/requests/search/queries/SearchQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapConnectionEdges } from 'utils/mappers/connection';

type SearchContentProps = {
    searchResults: TypeSearchQuery;
};

export const SearchContent: FC<SearchContentProps> = ({ searchResults }) => {
    const { t } = useTranslation();

    const mappedCategoriesSearchResults = mapConnectionEdges(searchResults.categoriesSearch.edges);

    return (
        <>
            {!!searchResults.articlesSearch.length && (
                <div>
                    <Webline>
                        <h2 className="h5 mb-2">{t('Found articles')}</h2>
                    </Webline>
                    <SimpleNavigation
                        isWithoutSlider
                        ariaLabel={t('Found articles')}
                        listedItems={searchResults.articlesSearch}
                    />
                </div>
            )}

            {!!searchResults.brandSearch.length && (
                <div>
                    <Webline>
                        <h2 className="h5 mb-2">{t('Found brands')}</h2>
                    </Webline>
                    <SimpleNavigation
                        isWithoutSlider
                        ariaLabel={t('Found brands')}
                        listedItems={searchResults.brandSearch}
                    />
                </div>
            )}

            {!!mappedCategoriesSearchResults?.length && (
                <div>
                    <Webline>
                        <h2 className="h5 mb-2">{t('Found categories')}</h2>
                    </Webline>
                    <SimpleNavigation
                        isWithoutSlider
                        ariaLabel={t('Found categories')}
                        listedItems={mappedCategoriesSearchResults}
                    />
                </div>
            )}
        </>
    );
};
