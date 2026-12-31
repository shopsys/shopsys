import { getLocalizedStaticPath, getStaticRewritePathByLocalizedPath } from 'config/staticRewritePaths';
import { getDomainIdByUrl } from 'utils/domain/domainConfig';
import { getUrlWithoutGetParameters } from 'utils/parsing/getUrlWithoutGetParameters';

export const extractSeoPageSlugFromUrl = (url: string, domain: string): string | null => {
    const slugOrI18nPagePath = getUrlWithoutGetParameters(url);

    if (slugOrI18nPagePath === '/' || slugOrI18nPagePath === '') {
        return '/';
    }

    const domainId = getDomainIdByUrl(domain);
    const localizedStaticPath = getLocalizedStaticPath(slugOrI18nPagePath, domainId);

    if (localizedStaticPath !== undefined) {
        return localizedStaticPath;
    }

    const isLocalizedStaticPath = getStaticRewritePathByLocalizedPath(slugOrI18nPagePath, domainId) !== undefined;

    return isLocalizedStaticPath ? slugOrI18nPagePath : null;
};
