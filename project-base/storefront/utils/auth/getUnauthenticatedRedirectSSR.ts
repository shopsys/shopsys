import { getStaticRewritePathKeyType, getStaticRewritePaths } from 'config/staticRewritePaths';
import { GetServerSidePropsContext, Redirect } from 'next';
import { getDomainIdByUrl } from 'utils/domain/domainConfig';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';
import { getLoginUrlWithRedirect } from './getLoginUrlWithRedirect';

const getLocalizedRedirectTarget = (path: string, domainUrl: string): string => {
    const domainId = getDomainIdByUrl(domainUrl);
    const staticPath = getStaticRewritePathKeyType(path, domainId);

    if (staticPath) {
        return getInternationalizedStaticUrl(staticPath, domainUrl);
    }

    const lastSegmentStart = path.lastIndexOf('/') + 1;
    const param = path.slice(lastSegmentStart);
    const templatePrefix = `${path.slice(0, lastSegmentStart)}:`;
    const template = Object.keys(getStaticRewritePaths(domainId)).find((route) => route.startsWith(templatePrefix));
    const routeKey = template && getStaticRewritePathKeyType(template, domainId);

    return param && routeKey ? getInternationalizedStaticUrl({ url: routeKey, param }, domainUrl) : path;
};

export const getUnauthenticatedRedirectSSR = (
    resolvedUrl: string,
    domainUrl: string,
    context: GetServerSidePropsContext,
    queryParams: string | null,
): { redirect: Redirect } => {
    const redirectTarget = getLocalizedRedirectTarget(resolvedUrl, domainUrl);

    return {
        redirect: {
            statusCode: 302,
            destination: getLoginUrlWithRedirect(`${redirectTarget}${queryParams ?? ''}`, domainUrl, context),
        },
    };
};
