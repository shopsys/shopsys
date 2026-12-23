import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { onGtmProductClickEventHandler } from 'gtm/handlers/onGtmProductClickEventHandler';
import { forwardRef } from 'react';
import { ProductItemProps } from './ProductListItem';
import { ProductListItemGridView } from './ProductListItemGridView';

export type CompactProductItemProps = Pick<
    ProductItemProps,
    | 'listIndex'
    | 'gtmProductListName'
    | 'gtmMessageOrigin'
    | 'className'
    | 'density'
    | 'allowKeyboardFocus'
    | 'highlightBadgeText'
> & {
    product: TypeCompactProductFragment;
    onClick?: (product: TypeCompactProductFragment, index: number) => void;
};

/**
 * A product card without the wishlist, comparison and cart actions, for products loaded
 * without the stock data the actions need.
 */
export const CompactProductListItem = forwardRef<HTMLLIElement, CompactProductItemProps>(
    (
        {
            product,
            listIndex,
            gtmProductListName,
            gtmMessageOrigin: _gtmMessageOrigin,
            onClick,
            allowKeyboardFocus = true,
            ...props
        },
        ref,
    ) => {
        const { url } = useDomainConfig();
        const { canSeePrices } = useAuthorization();

        return (
            <ProductListItemGridView
                {...props}
                product={product}
                forwardedRef={ref}
                allowKeyboardFocus={allowKeyboardFocus}
                onProductClick={() => {
                    onGtmProductClickEventHandler(product, gtmProductListName, listIndex, url, !canSeePrices);
                    onClick?.(product, listIndex);
                }}
            />
        );
    },
);
CompactProductListItem.displayName = 'CompactProductListItem';
