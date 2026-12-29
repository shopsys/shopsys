import { getSameOriginPath } from 'utils/auth/getSameOriginPath';

export const performAuthHardNavigation = (url?: string) => {
    if (url === undefined) {
        window.location.reload();

        return;
    }

    const sameOriginPath = getSameOriginPath(url, window.location.origin);

    window.location.replace(sameOriginPath === null ? '/' : `${window.location.origin}${sameOriginPath}`);
};
