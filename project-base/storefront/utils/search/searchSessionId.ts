import { isClient } from 'utils/isClient';
import { v4 as uuidV4 } from 'uuid';

// Groups the search queries sent since the last full page load (client-side navigations keep it) in search statistics.
// It lives only in the browser memory, without cookies and not linked to the user.
export const searchSessionId = isClient ? uuidV4() : null;
