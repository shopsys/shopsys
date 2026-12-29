import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { TypeSearchQueryVariables } from 'graphql/requests/search/queries/SearchQuery.generated';
import { TypeProductFilter, TypeProductOrderingModeEnum } from 'graphql/types';
import { calculatePageSize } from 'utils/loadMore/calculatePageSize';

type SearchQueryVariablesOptions = {
    search: string;
    page: number;
    loadMore: number;
    filter: TypeProductFilter | null;
    orderingMode: TypeProductOrderingModeEnum | null;
    userIdentifier: string;
    sessionId: string | null;
};

/**
 * The browser finds the search prefetched on the server only when both of them use exactly the same variables,
 * which is enforced by searchSsr.test.ts.
 */
export const getSearchQueryVariables = ({
    search,
    page,
    loadMore,
    filter,
    orderingMode,
    userIdentifier,
    sessionId,
}: SearchQueryVariablesOptions): TypeSearchQueryVariables => ({
    search,
    isAutocomplete: false,
    userIdentifier,
    endCursor: getEndCursor(page),
    filter,
    orderingMode,
    pageSize: calculatePageSize(loadMore),
    parameters: filter?.parameters?.map((parameter) => parameter.parameter) ?? [],
    sessionId,
});
