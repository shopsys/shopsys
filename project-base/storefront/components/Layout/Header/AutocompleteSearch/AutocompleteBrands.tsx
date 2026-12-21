import { TypeListedBrandFragment } from 'graphql/requests/brands/fragments/ListedBrandFragment.generated';
import { AutocompleteBrandLink } from './AutocompleteBrandLink';
import { AutocompleteSection } from './AutocompleteSection';

type AutocompleteBrandsProps = {
    title: string;
    brands: TypeListedBrandFragment[];
    onBrandClick: (brand: TypeListedBrandFragment) => void;
};

export const AutocompleteBrands: FC<AutocompleteBrandsProps> = ({ title, brands, onBrandClick }) => {
    if (!brands.length) {
        return null;
    }

    return (
        <AutocompleteSection title={title} variant="logos">
            {brands.map((brand) => (
                <AutocompleteBrandLink key={brand.uuid} brand={brand} onClick={() => onBrandClick(brand)} />
            ))}
        </AutocompleteSection>
    );
};
