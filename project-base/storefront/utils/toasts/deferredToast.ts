import type { toast } from 'react-toastify';

export type Toast = typeof toast;
type ToastOperation = (toast: Toast) => void;
type PendingToastOperation = { toastOperation: ToastOperation; toastId?: string };

let loadedToast: Toast | null = null;
let pendingToastOperations: PendingToastOperation[] = [];

/**
 * Keeps react-toastify out of the first-load JavaScript: the library arrives with the deferred
 * toast container, so operations requested earlier wait here and run in the order they came.
 * Pass the ID of the toast the operation shows or updates, so that dismissToast() can cancel it.
 */
export const runWithToast = (toastOperation: ToastOperation, toastId?: string): void => {
    if (loadedToast === null) {
        pendingToastOperations.push({ toastOperation, toastId });

        return;
    }

    toastOperation(loadedToast);
};

export const dismissToast = (toastId: string): void => {
    if (loadedToast === null) {
        // Nothing is shown yet, so the toast is dismissed by never running what was requested for it.
        pendingToastOperations = pendingToastOperations.filter((pending) => pending.toastId !== toastId);

        return;
    }

    loadedToast.dismiss(toastId);
};

export const registerLoadedToast = (toast: Toast): void => {
    loadedToast = toast;

    const toastOperationsToRun = pendingToastOperations;
    pendingToastOperations = [];

    for (const { toastOperation } of toastOperationsToRun) {
        toastOperation(toast);
    }
};
