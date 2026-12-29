import { getStringWithoutLeadingSlash } from 'utils/parsing/stringWIthoutSlash';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

export const getLoginPathWithRedirect = (redirectTargetUrl: string, domainUrl: string): string => {
    const [loginUrl] = getInternationalizedStaticUrls(['/login'], domainUrl);
    const redirectTarget = getStringWithoutLeadingSlash(redirectTargetUrl);
    const redirectQuery = redirectTarget.length > 0 ? `?r=${encodeURIComponent(redirectTarget)}` : '';

    return `${loginUrl}${redirectQuery}`;
};
