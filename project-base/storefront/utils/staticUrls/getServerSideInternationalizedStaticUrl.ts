import { getStaticRewritePathKeyType } from 'config/staticRewritePaths';
import { GetServerSidePropsContext, NextPageContext } from 'next';
import { getDomainIdByUrl } from 'utils/domain/domainConfig';
import { getQueryWithoutSlugTypeParameterFromQueryString } from 'utils/parsing/getQueryWithoutSlugTypeParameterFromQueryString';
import { getUrlWithoutGetParameters } from 'utils/parsing/getUrlWithoutGetParameters';
import { getInternationalizedStaticUrl } from './getInternationalizedStaticUrl';

export const getServerSideInternationalizedStaticUrl = (
    context: GetServerSidePropsContext | NextPageContext,
    domainUrl: string,
) => {
    if (!('resolvedUrl' in context)) {
        return { trimmedUrlWithoutQueryParams: '/', queryParams: null };
    }

    const trimmedUrlWithoutQueryParams = getUrlWithoutGetParameters(context.resolvedUrl);
    const staticRewritePath = getStaticRewritePathKeyType(trimmedUrlWithoutQueryParams, getDomainIdByUrl(domainUrl));

    if (!staticRewritePath) {
        return { trimmedUrlWithoutQueryParams: '/', queryParams: null };
    }

    const internationalizedStaticUrl = getInternationalizedStaticUrl(staticRewritePath, domainUrl);
    const queryParams = getQueryWithoutSlugTypeParameterFromQueryString(context.resolvedUrl.split('?')[1]);

    return {
        trimmedUrlWithoutQueryParams: internationalizedStaticUrl || trimmedUrlWithoutQueryParams,
        queryParams: queryParams ? `?${queryParams}` : null,
    };
};
