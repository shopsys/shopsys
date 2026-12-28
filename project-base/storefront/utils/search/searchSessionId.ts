import { isClient } from 'utils/isClient';
import { v4 as uuidV4 } from 'uuid';

const getSearchSessionIdFromServer = (): string | undefined => window.__NEXT_DATA__?.props?.pageProps?.searchSessionId;

// Groups the search queries sent since the last full page load (client-side navigations keep it) in search statistics.
// The search page rendered on the server has already sent its first query, so the browser continues with the same ID.
// It lives only in the browser memory, without cookies and not linked to the user.
export const searchSessionId = isClient ? (getSearchSessionIdFromServer() ?? uuidV4()) : null;
