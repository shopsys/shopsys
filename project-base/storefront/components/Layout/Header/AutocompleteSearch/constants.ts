export const AUTOCOMPLETE_PRODUCT_LIMIT = 5 as const;
// a phone shows fewer products, so the categories, brands and articles under them stay in reach
export const AUTOCOMPLETE_MOBILE_PRODUCT_LIMIT = 3 as const;
// fewer tips under the recent searches or a message, so the popup fits a small laptop
export const AUTOCOMPLETE_REDUCED_TIPS_LIMIT = 3 as const;
export const AUTOCOMPLETE_CATEGORY_LIMIT = 3 as const;
export const AUTOCOMPLETE_BRAND_LIMIT = 3 as const;
export const AUTOCOMPLETE_ARTICLE_LIMIT = 2 as const;
export const MINIMAL_SEARCH_QUERY_LENGTH = 1 as const;

/**
 * Selects the items that the arrow keys move between (marked with `data-autocomplete-item`), in the order of the
 * document: the recent searches and the products first, then the categories, brands and articles.
 */
export const AUTOCOMPLETE_ITEM_SELECTOR = '[data-autocomplete-item]';

/**
 * A result is a row of the hover system: white, grey on hover and grey as a whole when the keyboard selects it.
 */
export const AUTOCOMPLETE_ROW_TW_CLASS =
    'text-text-default hover:bg-background-more hover:text-text-default focus-visible:bg-background-more focus-visible:outline-border-default rounded-lg no-underline transition-colors hover:no-underline focus-visible:outline-2 focus-visible:-outline-offset-2';

/**
 * A chip on a phone, a row with an icon from the desktop up. A chip is grey already, so it darkens one step more than
 * a row. The row reaches over the edges of its column by its padding, so its icon stays aligned with the heading.
 */
export const AUTOCOMPLETE_CHIP_TW_CLASS =
    'font-secondary bg-background-more hover:bg-background-most focus-visible:bg-background-most vl:h-auto vl:min-h-8 vl:gap-2.5 vl:rounded-lg vl:bg-transparent vl:px-2 vl:py-1.5 vl:font-medium vl:whitespace-normal vl:hover:bg-background-more vl:focus-visible:bg-background-more flex h-11 items-center gap-2 rounded-full px-4 text-left text-sm leading-tight font-semibold whitespace-nowrap';

/**
 * The action beside the name of a section
 */
export const AUTOCOMPLETE_SECTION_ACTION_TW_CLASS =
    'font-secondary text-link-default hover:text-link-hovered shrink-0 cursor-pointer rounded-sm text-sm font-semibold underline';
