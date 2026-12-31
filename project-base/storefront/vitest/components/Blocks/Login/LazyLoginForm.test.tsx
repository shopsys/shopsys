import { render, screen, waitFor } from '@testing-library/react';
import { LazyLoginForm, preloadLoginForm } from 'components/Blocks/Login/LazyLoginForm';
import { describe, expect, test, vi } from 'vitest';

const loadLoginForm = vi.hoisted(() => vi.fn());
const finishLoading = vi.hoisted(() => ({ current: () => {} }));

vi.mock('components/Blocks/Login/LoginForm', async () => {
    loadLoginForm();
    await new Promise<void>((resolve) => {
        finishLoading.current = resolve;
    });

    return { LoginForm: ({ formName }: { formName: string }) => <form aria-label={formName} /> };
});
vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: undefined }],
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

describe('LazyLoginForm', () => {
    test('is loaded only when asked to and shows a skeleton until the form arrives', async () => {
        expect(loadLoginForm).not.toHaveBeenCalled();

        preloadLoginForm();
        await waitFor(() => expect(loadLoginForm).toHaveBeenCalledOnce());

        render(<LazyLoginForm formName="header-login-form" />);
        expect(screen.getByRole('status', { name: 'Loading login form' })).toBeInTheDocument();
        expect(screen.queryByRole('form')).not.toBeInTheDocument();

        finishLoading.current();

        expect(await screen.findByRole('form', { name: 'header-login-form' })).toBeInTheDocument();
        expect(screen.queryByRole('status', { name: 'Loading login form' })).not.toBeInTheDocument();
        expect(loadLoginForm).toHaveBeenCalledOnce();
    });
});
