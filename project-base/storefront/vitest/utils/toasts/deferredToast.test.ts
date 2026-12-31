import type { Toast } from 'utils/toasts/deferredToast';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const toast = { success: vi.fn(), dismiss: vi.fn() } as unknown as Toast;

const loadDeferredToast = async () => {
    vi.resetModules();

    return import('utils/toasts/deferredToast');
};

describe('deferredToast', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('holds operations until the toast library is loaded and then runs them in the requested order', async () => {
        const { registerLoadedToast, runWithToast } = await loadDeferredToast();

        runWithToast((loadedToast) => loadedToast.success('Saved'));
        runWithToast((loadedToast) => loadedToast.success('Sent'));

        expect(toast.success).not.toHaveBeenCalled();

        registerLoadedToast(toast);

        expect(vi.mocked(toast.success).mock.calls).toEqual([['Saved'], ['Sent']]);
    });

    test('never runs what was requested for a toast that is dismissed before the library is loaded', async () => {
        const { dismissToast, registerLoadedToast, runWithToast } = await loadDeferredToast();

        runWithToast((loadedToast) => loadedToast.success('Removed', { toastId: 'undo' }), 'undo');
        runWithToast((loadedToast) => loadedToast.success('Saved', { toastId: 'saved' }), 'saved');
        dismissToast('undo');
        registerLoadedToast(toast);

        expect(toast.success).toHaveBeenCalledExactlyOnceWith('Saved', { toastId: 'saved' });
        expect(toast.dismiss).not.toHaveBeenCalled();
    });

    test('dismisses a shown toast once the toast library is loaded', async () => {
        const { dismissToast, registerLoadedToast } = await loadDeferredToast();
        registerLoadedToast(toast);

        dismissToast('undo');

        expect(toast.dismiss).toHaveBeenCalledExactlyOnceWith('undo');
    });

    test('runs an operation immediately once the toast library is loaded', async () => {
        const { registerLoadedToast, runWithToast } = await loadDeferredToast();
        registerLoadedToast(toast);

        runWithToast((loadedToast) => loadedToast.success('Saved'));

        expect(toast.success).toHaveBeenCalledExactlyOnceWith('Saved');
    });
});
