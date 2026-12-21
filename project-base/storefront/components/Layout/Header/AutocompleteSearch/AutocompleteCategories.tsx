import { FolderIcon } from 'components/Basic/Icon/FolderIcon';
import { TypeSimpleCategoryFragment } from 'graphql/requests/categories/fragments/SimpleCategoryFragment.generated';
import { AutocompleteEntityLink } from './AutocompleteEntityLink';
import { AutocompleteSection } from './AutocompleteSection';

type AutocompleteCategoriesProps = {
    title: string;
    categories: TypeSimpleCategoryFragment[];
    searchQuery?: string;
    onCategoryClick: (category: TypeSimpleCategoryFragment) => void;
};

export const AutocompleteCategories: FC<AutocompleteCategoriesProps> = ({
    title,
    categories,
    searchQuery,
    onCategoryClick,
}) => {
    if (!categories.length) {
        return null;
    }

    return (
        <AutocompleteSection title={title} variant="chips">
            {categories.map((category) => (
                <AutocompleteEntityLink
                    key={category.uuid}
                    Icon={FolderIcon}
                    href={category.slug}
                    name={category.name}
                    searchQuery={searchQuery}
                    type="category"
                    onClick={() => onCategoryClick(category)}
                />
            ))}
        </AutocompleteSection>
    );
};
