import { TypeProductOrderingModeEnum } from 'graphql/types';
import { DefaultProductFiltersMapType } from 'store/slices/createSeoCategorySlice';
import { twJoin } from 'tailwind-merge';
import { FilterOptionsUrlQueryType } from 'types/productFilter';

/**
 * A fixed limit instead of measuring the available width, so the bar does not shift after hydration.
 */
const MAX_VISIBLE_SORT_TABS = 4;

/**
 * Tabs shared by the product list sorting, the review sorting and the product detail section navigation, so they
 * look the same: the active option has a darker text and the row's TabIndicator under it. Hover darkens the text and
 * shows a grey line where the TabIndicator would move. Both states keep one weight, so switching the active tab never
 * changes the width of the row. The sorting is a control of the list (products, reviews), so its text is small; the
 * product detail section navigation leads through the whole page and sets text-md.
 */
export const getSortingTabClassName = ({ isActive }: { isActive: boolean }) =>
    twJoin(
        'relative inline-flex min-h-11 cursor-pointer items-center rounded-detail px-1 font-secondary text-sm no-underline transition-colors hover:no-underline',
        // the hover line has the place and the shape of the TabIndicator (inside the px-1 padding, 3px high); it stays
        // when the hovered tab becomes the current one, so the TabIndicator slides into it and covers it
        'after:absolute after:inset-x-1 after:bottom-0 after:h-0.75 after:rounded-full after:transition-colors hover:after:bg-border-less',
        isActive ? 'font-bold text-text-default' : 'font-semibold text-text-less hover:text-text-default',
    );

/**
 * An option of a sorting dropdown on a phone (the product list, the reviews). Only the chosen option is semibold on the
 * accent background and has a checkmark, so the list reads as options and the choice stands out.
 */
export const getSortingOptionClassName = ({ isActive }: { isActive: boolean }) =>
    twJoin(
        'flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-none px-4 py-3 text-left font-secondary text-sm text-text-default no-underline hover:bg-background-more hover:text-text-default hover:no-underline',
        isActive && 'bg-background-accent-less font-semibold',
    );

/**
 * Splits the options into the visible tabs and the rest shown under "More".
 * The selected option always stays visible, it takes the place of the last visible tab.
 */
export const splitSortOptions = (
    sortOptions: TypeProductOrderingModeEnum[],
    selectedSortOption: TypeProductOrderingModeEnum,
) => {
    if (sortOptions.length <= MAX_VISIBLE_SORT_TABS) {
        return { visibleSortOptions: sortOptions, moreSortOptions: [] };
    }

    const visibleSortOptions = sortOptions.slice(0, MAX_VISIBLE_SORT_TABS);
    const isSelectedSortOptionHidden =
        sortOptions.includes(selectedSortOption) && !visibleSortOptions.includes(selectedSortOption);

    if (isSelectedSortOptionHidden) {
        visibleSortOptions[MAX_VISIBLE_SORT_TABS - 1] = selectedSortOption;
    }

    return {
        visibleSortOptions,
        moreSortOptions: sortOptions.filter((sortOption) => !visibleSortOptions.includes(sortOption)),
    };
};

export const getIsPriceRelatedSortOption = (sortOption: TypeProductOrderingModeEnum) =>
    sortOption === TypeProductOrderingModeEnum.PriceAsc || sortOption === TypeProductOrderingModeEnum.PriceDesc;

export const getActiveFilterCount = (
    currentFilter: FilterOptionsUrlQueryType | null,
    defaultProductFiltersMap: DefaultProductFiltersMapType,
) => {
    if (!currentFilter && !getHasDefaultFilters(defaultProductFiltersMap)) {
        return 0;
    }

    const parametersMap = new Map(currentFilter?.parameters?.map((parameter) => [parameter.parameter, parameter]));

    for (const [defaultParameterUuid, defaultParameterSelectedValues] of Array.from(
        defaultProductFiltersMap.parameters,
    )) {
        parametersMap.set(defaultParameterUuid, {
            parameter: defaultParameterUuid,
            values: Array.from(defaultParameterSelectedValues),
        });
    }

    const brandsCount = currentFilter?.brands?.length ?? 0;
    const flagsCount = new Set([...(currentFilter?.flags ?? []), ...Array.from(defaultProductFiltersMap.flags)]).size;
    const inStockCount = currentFilter?.onlyInStock ? 1 : 0;
    const priceCount = currentFilter?.minimalPrice !== undefined || currentFilter?.maximalPrice !== undefined ? 1 : 0;
    const parametersCount = Array.from(parametersMap.values()).reduce((count, parameter) => {
        if (parameter.values?.length) {
            return count + parameter.values.length;
        }

        return parameter.minimalValue !== undefined || parameter.maximalValue !== undefined ? count + 1 : count;
    }, 0);

    return brandsCount + flagsCount + inStockCount + priceCount + parametersCount;
};

const getHasDefaultFilters = (defaultProductFiltersMap: DefaultProductFiltersMapType) =>
    defaultProductFiltersMap.flags.size > 0 || defaultProductFiltersMap.parameters.size > 0;
