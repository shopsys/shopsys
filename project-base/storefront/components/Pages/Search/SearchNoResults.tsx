import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { SearchIcon } from 'components/Basic/Icon/SearchIcon';
import { Link } from 'components/Basic/Link/Link';
import { Tag } from 'components/Basic/Tag/Tag';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TIDs } from 'cypress/tids';
import { TypeCategoriesByColumnFragment } from 'graphql/requests/navigation/fragments/CategoriesByColumnsFragment.generated';
import { useNavigationQuery } from 'graphql/requests/navigation/queries/NavigationQuery.generated';
import { useId } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

type NavigationCategory = TypeCategoriesByColumnFragment['categoriesByColumns'][number]['categories'][number];

/**
 * The categories of the main menu in its order, each once, because one category can sit in more menu items.
 */
const getMainNavigationCategories = (navigation: TypeCategoriesByColumnFragment[]) => {
    const categoriesByUuid = new Map<string, NavigationCategory>();

    for (const navigationItem of navigation) {
        for (const column of navigationItem.categoriesByColumns) {
            for (const category of column.categories) {
                if (!categoriesByUuid.has(category.uuid)) {
                    categoriesByUuid.set(category.uuid, category);
                }
            }
        }
    }

    return [...categoriesByUuid.values()];
};

type SearchNoResultsProps = {
    searchString: string;
};

/**
 * Says that the search found no products and offers the next step: tips for another search, the categories
 * of the main menu and the contact form.
 */
export const SearchNoResults: FC<SearchNoResultsProps> = ({ searchString }) => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [contactFormUrl] = getInternationalizedStaticUrls(['/contact-form'], url);
    const [{ data: navigationData }] = useNavigationQuery();
    const categoriesHeadingId = useId();

    const mainNavigationCategories = getMainNavigationCategories(navigationData?.navigation ?? []);

    return (
        <EmptyState
            description={t('Check the spelling, use fewer words or try a more general term.')}
            icon={SearchIcon}
            tid={TIDs.search_no_results}
            title={t('No products matched "{{searchString}}"', { searchString })}
        >
            {!!mainNavigationCategories.length && (
                <nav aria-labelledby={categoriesHeadingId} className="mt-2 flex max-w-2xl flex-col items-center gap-3">
                    <p className="text-sm text-text-less" id={categoriesHeadingId}>
                        {t('Or browse the main categories')}
                    </p>

                    <ul className="flex flex-wrap justify-center gap-2" data-tid={TIDs.search_no_results_categories}>
                        {mainNavigationCategories.map((category) => (
                            <li key={category.uuid}>
                                {/* The card has the grey of a tag, so the tags take the page background to stay visible. */}
                                <Tag className="bg-background-default" href={category.slug} type="category">
                                    {category.name}
                                </Tag>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}

            <p className="mt-2 text-sm text-text-less">
                {t('Still cannot find it?')} <Link href={contactFormUrl}>{t('Write to us')}</Link>
            </p>
        </EmptyState>
    );
};
