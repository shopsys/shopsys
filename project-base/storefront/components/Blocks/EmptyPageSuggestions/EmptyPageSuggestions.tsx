import { DeferredLastVisitedProducts } from 'components/Blocks/Product/LastVisitedProducts/DeferredLastVisitedProducts';
import { useEmptyPageSuggestionsQuery } from 'graphql/requests/autocomplete/queries/EmptyPageSuggestionsQuery.generated';
import { OurTips } from './OurTips';
import { SuggestedCategories } from './SuggestedCategories';

type EmptyPageSuggestionsProps = {
    isAddToCartHidden?: boolean;
};

/**
 * Lets a customer continue from a page with nothing to show: the products they visited last, then the categories and
 * products that the administrator promotes as the favorites of the search.
 */
export const EmptyPageSuggestions: FC<EmptyPageSuggestionsProps> = ({ isAddToCartHidden }) => {
    const [{ data: suggestionsData }] = useEmptyPageSuggestionsQuery();
    const suggestedCategories = suggestionsData?.autocompleteFavorites.categories ?? [];
    const suggestedProducts = suggestionsData?.autocompleteFavorites.products ?? [];

    return (
        <>
            <DeferredLastVisitedProducts />

            {!!suggestedCategories.length && <SuggestedCategories categories={suggestedCategories} />}

            {!!suggestedProducts.length && (
                <OurTips isAddToCartHidden={isAddToCartHidden} products={suggestedProducts} />
            )}
        </>
    );
};
