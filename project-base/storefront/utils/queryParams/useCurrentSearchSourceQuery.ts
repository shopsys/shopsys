import { useRouter } from 'next/router';
import { UrlQueries } from 'types/urlQueries';
import { getQueryWithoutSlugTypeParameterFromParsedUrlQuery } from 'utils/parsing/getQueryWithoutSlugTypeParameterFromParsedUrlQuery';
import { SEARCH_SOURCE_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';

export const useCurrentSearchSourceQuery = () => {
    const router = useRouter();
    const query = getQueryWithoutSlugTypeParameterFromParsedUrlQuery(router.query) as UrlQueries;

    return query[SEARCH_SOURCE_QUERY_PARAMETER_NAME];
};
