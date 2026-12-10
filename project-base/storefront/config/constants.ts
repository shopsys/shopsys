import { TypeOrderItemTypeEnum, TypeProductOrderingModeEnum, TypeProductTypeEnum } from 'graphql/types';

export const DEFAULT_PAGE_SIZE = 30;
export const DEFAULT_ORDERS_SIZE = 28;
export const DEFAULT_BLOG_PAGE_SIZE = 6;
export const DEFAULT_SORT = TypeProductOrderingModeEnum.Priority as const;
// Align PRODUCT_LIST_LIMIT with the API limit
export const PRODUCT_LIST_LIMIT = 100;
// A larger page of the heavy comparison product fragment would exceed the Frontend API complexity limit
export const COMPARISON_PAGE_SIZE = 20;

/**
 * For those that are set to "true", we optimistically navigate out from a SEO category when a value of that type is changed
 * This setting needs to mirror the API functionality in the following way
 * - if a filter type "blocks" SEO category on API, it needs to be set as SEO sensitive
 * - if a filter type "allows" SEO category on API, it needs to be set as SEO insensitive
 *
 * @example
 * if the current URL is a SEO category "/my-seo-category" and sorting (which is SEO sensitive)
 * is changed, we navigate right away to "/my-normal-category?sort=NEW_SORTING"
 *
 * if the current URL is a SEO category "/my-seo-category" and availability (which is SEO insensitive)
 * is changed, we stay in the SEO category and navigate to "/my-seo-category?onlyInStock=true"
 */
export const SEO_SENSITIVE_FILTERS = {
    SORT: true,
    AVAILABILITY: false,
    PRICE: false,
    FLAGS: true,
    BRANDS: false,
    PARAMETERS: {
        CHECKBOX: true,
        SLIDER: false,
    },
};

export const BLOG_PREVIEW_VARIABLES = { first: 6, onlyHomepageArticles: true };

export const DEFAULT_SKELETON_TYPE = 'category';
export const DEFAULT_ORDERED_ITEMS_FILTER = {
    orderUuid: null,
    orderCreatedAfter: null,
    orderStatus: null,
    catnum: null,
    productUuid: null,
    type: TypeOrderItemTypeEnum.Product,
    excludeProductTypes: [TypeProductTypeEnum.ElectronicGiftVoucher],
};

export const DRAWER_WIDTH_CLASS_NAME = 'w-[calc(100vw-2.5rem)] min-w-0 max-w-100';

// an e-shop that does not send a newsletter turns it off, and the footer then has no newsletter band above it
export const IS_FOOTER_NEWSLETTER_ENABLED = true;
