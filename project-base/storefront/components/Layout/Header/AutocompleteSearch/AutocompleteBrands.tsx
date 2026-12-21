import { TagIcon } from 'components/Basic/Icon/TagIcon';
import { TypeSimpleBrandFragment } from 'graphql/requests/brands/fragments/SimpleBrandFragment.generated';
import { AutocompleteEntityLink } from './AutocompleteEntityLink';
import { AutocompleteSection } from './AutocompleteSection';

type AutocompleteBrandsProps = {
    title: string;
    brands: TypeSimpleBrandFragment[];
    searchQuery?: string;
    onBrandClick: (brand: TypeSimpleBrandFragment) => void;
};

export const AutocompleteBrands: FC<AutocompleteBrandsProps> = ({ title, brands, searchQuery, onBrandClick }) => {
    if (!brands.length) {
        return null;
    }

    return (
        <AutocompleteSection title={title} variant="chips">
            {brands.map((brand) => (
                <AutocompleteEntityLink
                    key={brand.slug}
                    Icon={TagIcon}
                    href={brand.slug}
                    name={brand.name}
                    searchQuery={searchQuery}
                    type="brand"
                    onClick={() => onBrandClick(brand)}
                />
            ))}
        </AutocompleteSection>
    );
};
