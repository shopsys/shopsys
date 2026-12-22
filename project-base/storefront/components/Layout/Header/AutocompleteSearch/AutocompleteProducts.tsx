import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useGtmSliderProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmSliderProductListViewEvent';
import { AutocompleteProductLink } from './AutocompleteProductLink';
import { AutocompleteSection } from './AutocompleteSection';

type AutocompleteProductsProps = {
    title: string;
    products: TypeCompactProductFragment[];
    gtmProductListName: GtmProductListNameType;
    tid?: string;
    onProductClick: (product: TypeCompactProductFragment) => void;
};

export const AutocompleteProducts: FC<AutocompleteProductsProps> = ({
    title,
    products,
    gtmProductListName,
    tid,
    onProductClick,
}) => {
    useGtmSliderProductListViewEvent(products, gtmProductListName);

    if (!products.length) {
        return null;
    }

    return (
        <AutocompleteSection tid={tid} title={title}>
            {products.map((product, index) => (
                <AutocompleteProductLink
                    key={product.uuid}
                    gtmProductListName={gtmProductListName}
                    listIndex={index}
                    product={product}
                    onClick={onProductClick}
                />
            ))}
        </AutocompleteSection>
    );
};
