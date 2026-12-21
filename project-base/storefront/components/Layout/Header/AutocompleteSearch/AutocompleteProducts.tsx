import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useGtmSliderProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmSliderProductListViewEvent';
import { AutocompleteProductLink } from './AutocompleteProductLink';
import { AutocompleteSection } from './AutocompleteSection';

type AutocompleteProductsProps = {
    title: string;
    products: TypeCompactProductFragment[];
    gtmProductListName: GtmProductListNameType;
    /**
     * The badge makes the first product stand out from the others, so a single product goes without it.
     */
    highlightFirstItemBadgeText?: string;
    tid?: string;
    searchQuery?: string;
    /**
     * Shown beside the title
     */
    action?: React.ReactNode;
    onProductClick: (product: TypeCompactProductFragment) => void;
};

export const AutocompleteProducts: FC<AutocompleteProductsProps> = ({
    title,
    products,
    gtmProductListName,
    highlightFirstItemBadgeText,
    tid,
    searchQuery,
    action,
    onProductClick,
}) => {
    useGtmSliderProductListViewEvent(products, gtmProductListName);

    if (!products.length) {
        return null;
    }

    const firstItemBadgeText = products.length > 1 ? highlightFirstItemBadgeText : undefined;

    return (
        <AutocompleteSection action={action} tid={tid} title={title} variant="products">
            {products.map((product, index) => (
                <AutocompleteProductLink
                    key={product.uuid}
                    gtmProductListName={gtmProductListName}
                    highlightBadgeText={index === 0 ? firstItemBadgeText : undefined}
                    listIndex={index}
                    product={product}
                    searchQuery={searchQuery}
                    onClick={onProductClick}
                />
            ))}
        </AutocompleteSection>
    );
};
