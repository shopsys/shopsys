import { getStaticRewritePathKeyType, STATIC_REWRITE_PATHS } from 'config/staticRewritePaths';
import { GetServerSidePropsContext, Redirect } from 'next';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';
import { getLoginUrlWithRedirect } from './getLoginUrlWithRedirect';

const getLocalizedRedirectTarget = (path: string, domainUrl: string): string => {
    const staticPath = getStaticRewritePathKeyType(path, domainUrl);
    if (staticPath) {
        return getInternationalizedStaticUrl(staticPath, domainUrl);
    }

    const lastSegmentStart = path.lastIndexOf('/') + 1;
    const param = path.slice(lastSegmentStart);
    const templatePrefix = `${path.slice(0, lastSegmentStart)}:`;
    const template = Object.keys(STATIC_REWRITE_PATHS[domainUrl]).find((route) => route.startsWith(templatePrefix));
    const routeKey = template && getStaticRewritePathKeyType(template, domainUrl);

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
