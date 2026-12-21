export const AUTOCOMPLETE_PRODUCT_LIMIT = 5 as const;
// a phone shows fewer products, so the brands and articles under them and the link to all results stay in reach
export const AUTOCOMPLETE_MOBILE_PRODUCT_LIMIT = 3 as const;
export const AUTOCOMPLETE_CATEGORY_LIMIT = 3 as const;
export const AUTOCOMPLETE_BRAND_LIMIT = 3 as const;
export const AUTOCOMPLETE_ARTICLE_LIMIT = 2 as const;
export const MINIMAL_SEARCH_QUERY_LENGTH = 1 as const;

/**
 * Selects the items that the arrow keys move between (marked with `data-autocomplete-item`), in the order of the
 * document: the recent searches first, then the left column and the products.
 */
export const AUTOCOMPLETE_ITEM_SELECTOR = '[data-autocomplete-item]';

/**
 * A result is a row of the hover system: white, grey on hover and grey as a whole when the keyboard selects it.
 */
export const AUTOCOMPLETE_ROW_TW_CLASS =
    'text-text-default hover:bg-background-more hover:text-text-default focus-visible:bg-background-more focus-visible:outline-border-default rounded-lg no-underline transition-colors hover:no-underline focus-visible:outline-2 focus-visible:-outline-offset-2';

export const AUTOCOMPLETE_TILE_TW_CLASS = 'flex shrink-0 items-center justify-center overflow-hidden';

/**
 * Chips in one row that scrolls up to the edges of the popup on a phone.
 */
export const AUTOCOMPLETE_CHIP_ROW_TW_CLASS =
    'hide-scrollbar vl:mx-0 vl:overflow-visible vl:px-0 -mx-5 flex flex-row gap-2 overflow-x-auto overscroll-x-contain px-5';
