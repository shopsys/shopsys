import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useAccountLoginPopup } from 'components/Blocks/Popup/useAccountLoginPopup';
import { useSessionStore } from 'store/useSessionStore';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const router = vi.hoisted(() => ({ asPath: '/', push: vi.fn() }));

vi.mock('next/router', () => ({ useRouter: () => router }));
vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com/' }),
}));
vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));
vi.mock('components/Blocks/Popup/AccountLoginPopup', () => {
    throw new Error('Loading chunk failed');
});

const TestPage = () => {
    const portalContent = useSessionStore((state) => state.portalContent);
    const { isAccountLoginPopupOpen, openAccountLoginPopup } = useAccountLoginPopup('test-login-form');

    return (
        <>
            <button aria-expanded={isAccountLoginPopupOpen} type="button" onClick={openAccountLoginPopup}>
                Account
            </button>
            {portalContent}
        </>
    );
};

describe('useAccountLoginPopup', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        useSessionStore.setState({ portalContent: null });
    });

    test('sends the visitor to the login page when the popup cannot be loaded', async () => {
        router.asPath = '/';
        const user = userEvent.setup();
        render(<TestPage />);
        const accountButton = screen.getByRole('button', { name: 'Account' });

        await user.click(accountButton);

        await waitFor(() => expect(router.push).toHaveBeenCalledExactlyOnceWith('/login'));
        expect(accountButton).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    test('lets the login page return the visitor to the page the popup was opened on', async () => {
        router.asPath = '/garden-tools?page=2';
        const user = userEvent.setup();
        render(<TestPage />);

        await user.click(screen.getByRole('button', { name: 'Account' }));

        await waitFor(() => expect(router.push).toHaveBeenCalledExactlyOnceWith('/login?r=garden-tools%3Fpage%3D2'));
    });
});
