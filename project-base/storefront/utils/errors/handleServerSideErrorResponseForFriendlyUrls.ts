import { GetServerSidePropsContext } from 'next';
import { CombinedError } from 'urql';
import { getLoginUrlWithRedirect } from 'utils/auth/getLoginUrlWithRedirect';
import { isAuthError } from 'utils/errors/isAuthError';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { isExpectedPriceFilterError } from './expectedErrors';
import { throwOnInternalServerError } from './internalServerError';

export const handleServerSideErrorResponseForFriendlyUrls = (
    error: CombinedError | undefined,
    serverSideRequestData: unknown,
    context: GetServerSidePropsContext,
    domainUrl: string,
    urlSlug: string | undefined = undefined,
) => {
    if (isAuthError(error)) {
        const redirectTargetUrlWithLeadingSlash = getInternationalizedStaticUrls(['/login'], domainUrl)[0];

        return {
            redirect: {
                destination: getLoginUrlWithRedirect(redirectTargetUrlWithLeadingSlash, domainUrl, context),
                permanent: false,
            },
        };
    }

    throwOnInternalServerError(error);

    if (isExpectedPriceFilterError(error)) {
        return {
            redirect: {
                destination: `${domainUrl}/${urlSlug}`,
                permanent: false,
            },
        };
    }

    if (!serverSideRequestData && !(context.res.statusCode === 503)) {
        return {
            notFound: true as const,
        };
    }

    return null;
};
