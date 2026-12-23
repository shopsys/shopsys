import { TypeProductFilterOptionsFragment } from 'graphql/requests/productFilterOptions/fragments/ProductFilterOptionsFragment.generated';

export type ParametersType = NonNullable<TypeProductFilterOptionsFragment['parameters']>[number];

export type FilterOptionsParameterUrlQueryType = {
    parameter: string;
    values?: string[];
    minimalValue?: number;
    maximalValue?: number;
};

export type FilterOptionsUrlQueryType = {
    brands?: string[];
    flags?: string[];
    minimalPrice?: number;
    maximalPrice?: number;
    onlyInStock?: boolean;
    parameters?: FilterOptionsParameterUrlQueryType[];
};
