import { beforeEach, describe, expect, test, vi } from 'vitest';

const importSearchSessionId = async (pageProps: Record<string, unknown>) => {
    vi.stubGlobal('__NEXT_DATA__', { props: { pageProps } });

    return (await import('utils/search/searchSessionId')).searchSessionId;
};

describe('searchSessionId', () => {
    beforeEach(() => {
        vi.resetModules();
        vi.unstubAllGlobals();
    });

    test('continues with the session ID of the search prefetched on the server', async () => {
        expect(await importSearchSessionId({ searchSessionId: 'server-session-id' })).toBe('server-session-id');
    });

    test('generates its own session ID when the server prefetched no search', async () => {
        expect(await importSearchSessionId({})).toMatch(/^[0-9a-f-]{36}$/);
    });
});
