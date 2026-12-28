import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useAccountLoginPopup } from 'components/Blocks/Popup/useAccountLoginPopup';
import { useSessionStore } from 'store/useSessionStore';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const loadAccountLoginPopup = vi.hoisted(() => vi.fn());

vi.mock('components/Blocks/Popup/AccountLoginPopup', () => {
    loadAccountLoginPopup();

    return {
        AccountLoginPopup: ({ loginFormName }: { loginFormName: string }) => (
            <div aria-label="Account login" data-form-name={loginFormName} role="dialog" />
        ),
    };
});

const TestPage = () => {
    const portalContent = useSessionStore((state) => state.portalContent);
    const { openAccountLoginPopup, preloadAccountLoginPopup } = useAccountLoginPopup('test-login-form');

    return (
        <>
            <button type="button" onClick={preloadAccountLoginPopup}>
                Preload
            </button>
            <button type="button" onClick={openAccountLoginPopup}>
                Account
            </button>
            {portalContent}
        </>
    );
};

describe('useAccountLoginPopup preloading', () => {
    beforeEach(() => {
        useSessionStore.setState({ portalContent: null });
    });

    test('loads the popup only when asked to and opens it for the given form afterwards', async () => {
        const user = userEvent.setup();
        render(<TestPage />);

        expect(loadAccountLoginPopup).not.toHaveBeenCalled();

        await user.click(screen.getByRole('button', { name: 'Preload' }));

        await waitFor(() => expect(loadAccountLoginPopup).toHaveBeenCalledOnce());
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Account' }));

        expect(await screen.findByRole('dialog', { name: 'Account login' })).toHaveAttribute(
            'data-form-name',
            'test-login-form',
        );
        expect(loadAccountLoginPopup).toHaveBeenCalledOnce();
    });
});
