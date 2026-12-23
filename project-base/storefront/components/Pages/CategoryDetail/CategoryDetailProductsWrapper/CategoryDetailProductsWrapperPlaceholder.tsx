import { Adverts } from 'components/Blocks/Adverts/Adverts';
import { FilteredProductsEmptyState } from 'components/Blocks/Product/FilteredProductsEmptyState/FilteredProductsEmptyState';
import { ProductListItemPlaceholder } from 'components/Blocks/Product/ProductsList/ProductListItemPlaceholder';
import {
    productListTwClass,
    productListViewModeListTwClass,
} from 'components/Blocks/Product/ProductsList/productsListConstants';
import { useCookiesStore } from 'store/useCookiesStore';
import { CategoryDetailProductsWrapperProps } from './CategoryDetailProductsWrapper';

type CategoryDetailProductsWrapperPlaceholderProps = Pick<CategoryDetailProductsWrapperProps, 'category' | 'products'>;

export const CategoryDetailProductsWrapperPlaceholder: FC<CategoryDetailProductsWrapperPlaceholderProps> = ({
    category,
    products,
}) => {
    const productListViewMode = useCookiesStore((store) => store.productListViewMode);
    const productListPlaceholderTwClass =
        productListViewMode === 'grid' ? productListTwClass : productListViewModeListTwClass;

    if (!products?.length) {
        return <FilteredProductsEmptyState />;
    }

    return (
        <ul className={productListPlaceholderTwClass}>
            {products.map((product) => (
                <ProductListItemPlaceholder
                    key={product.uuid}
                    product={product}
                    productListViewMode={productListViewMode}
                />
            ))}

            <li className="col-span-full row-start-2 mx-auto w-full min-w-0 justify-center">
                <Adverts isSingle currentCategory={category} positionName="productListSecondRow" />
            </li>
        </ul>
    );
};
