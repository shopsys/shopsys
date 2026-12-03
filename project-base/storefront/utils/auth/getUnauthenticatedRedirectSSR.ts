import { getStaticRewritePathKeyType } from 'config/staticRewritePaths';
import { GetServerSidePropsContext, Redirect } from 'next';
import { getInternationalizedStaticUrl } from 'utils/staticUrls/getInternationalizedStaticUrl';
import { getLoginUrlWithRedirect } from './getLoginUrlWithRedirect';

export const getUnauthenticatedRedirectSSR = (
    resolvedUrl: string,
    domainUrl: string,
    context: GetServerSidePropsContext,
    queryParams: string | null,
): { redirect: Redirect } => {
    const staticPath = getStaticRewritePathKeyType(resolvedUrl, domainUrl);
    const redirectTarget = staticPath ? getInternationalizedStaticUrl(staticPath, domainUrl) : resolvedUrl;

    return {
        redirect: {
            statusCode: 302,
            destination: getLoginUrlWithRedirect(`${redirectTarget}${queryParams ?? ''}`, domainUrl, context),
        },
    };
};
