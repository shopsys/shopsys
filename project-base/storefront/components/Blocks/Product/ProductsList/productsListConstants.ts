import { twJoin } from 'tailwind-merge';

export type ProductListGridVariant = 'default' | 'narrow';

const productListGridBaseTwClass = 'relative grid gap-2.5 sm:gap-x-5 sm:gap-y-6';

export const productListTwClass = twJoin(
    productListGridBaseTwClass,
    'grid-cols-1',
    'xs:grid-cols-2',
    'lg:grid-cols-3',
    'xl:grid-cols-4',
    'xxl:grid-cols-5',
);

// For a list next to a side navigation (e.g. the customer account menu), which leaves less room for the columns
const productListNarrowTwClass = twJoin(productListGridBaseTwClass, 'grid-cols-1', 'xs:grid-cols-2', 'vl:grid-cols-3');

export const getProductListGridTwClass = (gridVariant: ProductListGridVariant): string =>
    gridVariant === 'narrow' ? productListNarrowTwClass : productListTwClass;

export const productListViewModeListTwClass = 'relative grid grid-cols-1 gap-2';
