import { getLocalizedStaticPath, StaticRewritePathKeyType } from 'config/staticRewritePaths';
import { getDomainIdByUrl } from 'utils/domain/domainConfig';

export type Url = StaticRewritePathKeyType | { url: StaticRewritePathKeyType; param: string | undefined | null };

export const getInternationalizedStaticUrl = (url: Url, domainUrl: string) => {
    const staticRewritePath = typeof url === 'string' ? url : url.url;
    const localizedStaticPath = getLocalizedStaticPath(staticRewritePath, getDomainIdByUrl(domainUrl));

    if (localizedStaticPath === undefined) {
        return '';
    }

    if (typeof url === 'string') {
        return localizedStaticPath;
    }

    const staticPart = localizedStaticPath.split(':')[0];

    return staticPart + (url.param ?? '');
};
