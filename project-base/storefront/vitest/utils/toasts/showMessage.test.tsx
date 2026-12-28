import { act, render, screen } from '@testing-library/react';
import { ToastContainerWrapper } from 'components/Pages/App/ToastContainerWrapper';
import { toast } from 'react-toastify';
import { showMessage } from 'utils/toasts/showMessage';
import { afterEach, describe, expect, test, vi } from 'vitest';

const loadToastsAnew = async () => {
    vi.resetModules();
    const { showMessage } = await import('utils/toasts/showMessage');
    const { dismissToast, runWithToast } = await import('utils/toasts/deferredToast');
    const { ToastContainerWrapper: LateToastContainerWrapper } = await import(
        'components/Pages/App/ToastContainerWrapper'
    );

    return { showMessage, dismissToast, runWithToast, LateToastContainerWrapper };
};

// react-toastify applies toast.update() after 100 ms, so an unwanted update would show up only then.
const waitForToastUpdateDelay = () => act(() => new Promise((resolve) => setTimeout(resolve, 150)));

describe('showMessage', () => {
    afterEach(() => {
        act(() => {
            toast.dismiss();
        });
    });

    test('shows a message requested before the toast container is loaded', async () => {
        const { showMessage: showMessageBeforeContainer, LateToastContainerWrapper } = await loadToastsAnew();

        showMessageBeforeContainer('Saved before the container', 'success');
        render(<LateToastContainerWrapper />);

        expect(await screen.findByText('Saved before the container')).toBeInTheDocument();
    });

    test('does not show a message dismissed before the toast container is loaded', async () => {
        const {
            showMessage: showMessageBeforeContainer,
            dismissToast,
            LateToastContainerWrapper,
        } = await loadToastsAnew();

        showMessageBeforeContainer('Product removed', 'success', { toastId: 'undo' });
        showMessageBeforeContainer('Another product removed', 'success', { toastId: 'undo', updateExisting: true });
        dismissToast('undo');
        showMessageBeforeContainer('Saved', 'success');
        render(<LateToastContainerWrapper />);

        expect(await screen.findByText('Saved')).toBeInTheDocument();
        await waitForToastUpdateDelay();
        expect(screen.queryByText('Product removed')).not.toBeInTheDocument();
        expect(screen.queryByText('Another product removed')).not.toBeInTheDocument();
    });

    test('shows a message requested again after its toast was dismissed before the container is loaded', async () => {
        const {
            showMessage: showMessageBeforeContainer,
            dismissToast,
            LateToastContainerWrapper,
        } = await loadToastsAnew();

        showMessageBeforeContainer('Product removed', 'success', { toastId: 'undo' });
        dismissToast('undo');
        showMessageBeforeContainer('Another product removed', 'success', { toastId: 'undo' });
        render(<LateToastContainerWrapper />);

        expect(await screen.findByText('Another product removed')).toBeInTheDocument();
        expect(screen.queryByText('Product removed')).not.toBeInTheDocument();
    });

    test('does not show a progress toast that was updated and dismissed before the toast container is loaded', async () => {
        const { runWithToast, dismissToast, LateToastContainerWrapper } = await loadToastsAnew();

        runWithToast((lateToast) => lateToast.loading('Logging out...', { toastId: 'logout' }), 'logout');
        runWithToast((lateToast) => lateToast.update('logout', { render: 'Taking longer than usual' }), 'logout');
        dismissToast('logout');
        render(<LateToastContainerWrapper />);

        await waitForToastUpdateDelay();
        expect(screen.queryByText('Logging out...')).not.toBeInTheDocument();
        expect(screen.queryByText('Taking longer than usual')).not.toBeInTheDocument();
    });

    test('renders an HTML-like message as text', async () => {
        const maliciousMessage = '<img src=x onerror="alert(1)">';
        render(<ToastContainerWrapper />);

        act(() => {
            showMessage(maliciousMessage, 'info');
        });

        expect(await screen.findByText(maliciousMessage)).toBeInTheDocument();
        expect(document.querySelector('img')).not.toBeInTheDocument();
    });

    test('announces only the message and hides technical controls', async () => {
        render(<ToastContainerWrapper />);

        act(() => {
            showMessage('Saved', 'success');
        });

        expect(await screen.findByRole('region', { name: 'Notifications' })).toBeInTheDocument();
        expect(screen.getByRole('alert')).toHaveTextContent('Saved');
        expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
        expect(document.querySelector('button[aria-hidden="true"]')).toHaveAttribute('tabindex', '-1');
        expect(document.querySelector('.Toastify__progress-bar')).toHaveAttribute('aria-hidden', 'true');
    });
});
