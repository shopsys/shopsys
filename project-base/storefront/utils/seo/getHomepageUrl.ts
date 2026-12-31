import { getStringWithoutTrailingSlash } from 'utils/parsing/stringWIthoutSlash';

export const getHomepageUrl = (domainUrl: string): string => {
    const url = getStringWithoutTrailingSlash(domainUrl);

    return new URL(domainUrl).pathname === '/' ? `${url}/` : url;
};
