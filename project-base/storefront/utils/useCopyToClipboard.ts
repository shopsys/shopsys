import { useEffect, useRef, useState } from 'react';

export type CopyToClipboardState = 'default' | 'copied' | 'failed';

const COPY_STATE_RESET_DELAY_MS = 2000;

export const useCopyToClipboard = () => {
    const [copyState, setCopyState] = useState<CopyToClipboardState>('default');
    const resetCopyStateTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(resetCopyStateTimeoutRef.current), []);

    const copyToClipboard = async (text: string) => {
        clearTimeout(resetCopyStateTimeoutRef.current);

        try {
            await navigator.clipboard.writeText(text);
            setCopyState('copied');
        } catch {
            setCopyState('failed');
        }

        resetCopyStateTimeoutRef.current = setTimeout(() => setCopyState('default'), COPY_STATE_RESET_DELAY_MS);
    };

    return { copyState, copyToClipboard };
};
