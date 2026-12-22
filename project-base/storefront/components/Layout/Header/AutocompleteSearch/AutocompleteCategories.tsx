import { GridIcon } from 'components/Basic/Icon/GridIcon';
import { TypeListedCategoryFragment } from 'graphql/requests/categories/fragments/ListedCategoryFragment.generated';
import { AutocompleteEntityLink } from './AutocompleteEntityLink';
import { AutocompleteSection } from './AutocompleteSection';

type AutocompleteCategoriesProps = {
    title: string;
    categories: TypeListedCategoryFragment[];
    onCategoryClick: (category: TypeListedCategoryFragment) => void;
};

export const AutocompleteCategories: FC<AutocompleteCategoriesProps> = ({ title, categories, onCategoryClick }) => {
    if (!categories.length) {
        return null;
    }

    return (
        <AutocompleteSection title={title} variant="entities">
            {categories.map((category) => (
                <AutocompleteEntityLink
                    key={category.uuid}
                    fallback={<GridIcon className="size-4" />}
                    href={category.slug}
                    image={category.mainImage}
                    name={category.name}
                    type="category"
                    onClick={() => onCategoryClick(category)}
                />
            ))}
        </AutocompleteSection>
    );
};
