import { GetServerSidePropsContext } from 'next';
import { getBasePathWithLocale } from 'utils/domain/domainUtils';
import { getLoginPathWithRedirect } from './getLoginPathWithRedirect';

export const getLoginUrlWithRedirect = (
    redirectTargetUrl: string,
    domainUrl: string,
    context: GetServerSidePropsContext,
): string => getBasePathWithLocale(getLoginPathWithRedirect(redirectTargetUrl, domainUrl), context);
