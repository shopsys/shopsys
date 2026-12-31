import { FilterOptionsParameterUrlQueryType, FilterOptionsUrlQueryType } from 'types/productFilter';

const getSortedUuids = (uuids: string[] | undefined) => uuids && [...uuids].sort();

const getSortedParameters = (parameters: FilterOptionsParameterUrlQueryType[] | undefined) =>
    parameters
        ?.map(({ parameter, values, minimalValue, maximalValue }) => ({
            parameter,
            values: getSortedUuids(values),
            minimalValue,
            maximalValue,
        }))
        .sort((first, second) => (first.parameter < second.parameter ? -1 : 1));

/**
 * The filter is serialized into the URL, so the same selection has to produce the same order of properties and values
 * no matter in which order the customer selected them
 */
export const getFilterInStableOrder = ({
    onlyInStock,
    minimalPrice,
    maximalPrice,
    brands,
    flags,
    parameters,
}: FilterOptionsUrlQueryType): FilterOptionsUrlQueryType => ({
    onlyInStock: onlyInStock || undefined,
    minimalPrice,
    maximalPrice,
    brands: getSortedUuids(brands),
    flags: getSortedUuids(flags),
    parameters: getSortedParameters(parameters),
});
