import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MenuIconicItemUserUnauthenticated } from 'components/Layout/Header/MenuIconic/MenuIconicItemUserUnauthenticated';
import type { ComponentProps, PropsWithChildren } from 'react';
import { useSessionStore } from 'store/useSessionStore';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const finishLoading = vi.hoisted(() => ({ current: () => {} }));

vi.mock('components/Blocks/Login/LoginForm', async () => {
    await new Promise<void>((resolve) => {
        finishLoading.current = resolve;
    });

    return { LoginForm: () => <form aria-label="Login form" /> };
});
vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: undefined }],
}));
vi.mock('next/router', () => ({ useRouter: () => ({ asPath: '/', push: vi.fn() }) }));
vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com/' }),
}));
vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('components/Basic/Image/Image', () => ({ Image: () => null }));
vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ children, href }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
}));
vi.mock('components/Forms/Button/LinkButton', () => ({
    LinkButton: ({ children, href }: PropsWithChildren<{ href: string }>) => <a href={href}>{children}</a>,
}));

const TestPage = () => {
    const portalContent = useSessionStore((state) => state.portalContent);

    return (
        <>
            <MenuIconicItemUserUnauthenticated loginFormName="header-login-form" />
            {portalContent}
        </>
    );
};

describe('AccountLoginPopup while the login form is loading', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                disconnect() {}
            },
        );
        useSessionStore.setState({ portalContent: null, storedFocusElement: null, storedFocusFallbackSelector: null });
    });
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    test('is already usable with the keyboard and keeps focus when the form arrives', async () => {
        const user = userEvent.setup();
        render(<TestPage />);
        const trigger = screen.getByRole('button', { name: 'Show registration and login popup' });
        await user.click(trigger);

        const dialog = screen.getByRole('dialog', { name: 'Login' });
        const close = within(dialog).getByRole('button', { name: 'Close popup' });
        const createAccount = within(dialog).getByRole('link', { name: 'Create account' });
        expect(within(dialog).getByRole('status', { name: 'Loading login form' })).toBeInTheDocument();
        expect(dialog).toContainElement(document.activeElement as HTMLElement);

        createAccount.focus();
        await user.tab();
        expect(close).toHaveFocus();
        await user.tab({ shift: true });
        expect(createAccount).toHaveFocus();

        await user.keyboard('{Escape}');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        await waitFor(() => expect(trigger).toHaveFocus());

        await user.click(trigger);
        const focusedElement = document.activeElement;
        finishLoading.current();

        expect(await screen.findByRole('form', { name: 'Login form' })).toBeInTheDocument();
        expect(screen.queryByRole('status', { name: 'Loading login form' })).not.toBeInTheDocument();
        expect(focusedElement).toHaveFocus();
        expect(screen.getByRole('dialog')).toContainElement(focusedElement as HTMLElement);
    });
});
