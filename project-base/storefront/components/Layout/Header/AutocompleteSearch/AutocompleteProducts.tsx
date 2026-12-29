import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useGtmSliderProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmSliderProductListViewEvent';
import { AutocompleteProductLink } from './AutocompleteProductLink';
import { AutocompleteSection } from './AutocompleteSection';
import { AUTOCOMPLETE_MOBILE_PRODUCT_LIMIT, AUTOCOMPLETE_PRODUCT_LIMIT } from './constants';

type AutocompleteProductsProps = {
    title: string;
    products: TypeCompactProductFragment[];
    gtmProductListName: GtmProductListNameType;
    isDesktop: boolean;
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
    isDesktop,
    highlightFirstItemBadgeText,
    tid,
    searchQuery,
    action,
    onProductClick,
}) => {
    // the analytics report the same products as the customer sees
    const productLimit = isDesktop ? AUTOCOMPLETE_PRODUCT_LIMIT : AUTOCOMPLETE_MOBILE_PRODUCT_LIMIT;
    const visibleProducts = products.slice(0, productLimit);

    useGtmSliderProductListViewEvent(visibleProducts, gtmProductListName);

    if (!visibleProducts.length) {
        return null;
    }

    const firstItemBadgeText = visibleProducts.length > 1 ? highlightFirstItemBadgeText : undefined;

    return (
        <AutocompleteSection action={action} tid={tid} title={title} variant="products">
            {visibleProducts.map((product, index) => (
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
