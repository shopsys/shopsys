export const getSameOriginPath = (url: string, origin: string): string | null => {
    try {
        const urlObject = new URL(url, origin);

        if (urlObject.origin !== origin || /^\/[/\\]/.test(urlObject.pathname)) {
            return null;
        }

        return `${urlObject.pathname}${urlObject.search}${urlObject.hash}`;
    } catch {
        return null;
    }
};
