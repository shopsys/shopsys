import { render, screen, waitFor } from '@testing-library/react';
import { LazyLoginForm } from 'components/Blocks/Login/LazyLoginForm';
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
vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: undefined }],
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('components/Blocks/Login/LoginForm', () => {
    throw new Error('Loading chunk failed');
});

const TestPortal = () => useSessionStore((state) => state.portalContent);

describe('LazyLoginForm that cannot be loaded', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        useSessionStore.setState({ portalContent: <LazyLoginForm formName="header-login-form" /> });
    });

    test('keeps the skeleton and leaves closing the popup to the navigation it starts', async () => {
        router.asPath = '/';
        router.push.mockResolvedValue(true);
        const closePortalContent = vi.spyOn(useSessionStore.getState(), 'closePortalContent');
        render(<TestPortal />);

        await waitFor(() => expect(router.push).toHaveBeenCalledExactlyOnceWith('/login'));
        await router.push.mock.results[0].value;

        expect(screen.getByRole('status', { name: 'Loading login form' })).toBeInTheDocument();
        expect(closePortalContent).not.toHaveBeenCalled();
    });

    test('lets the login page return the visitor to the page the popup was opened on', async () => {
        router.asPath = '/garden-tools?page=2';
        router.push.mockResolvedValue(true);
        render(<TestPortal />);

        await waitFor(() => expect(router.push).toHaveBeenCalledExactlyOnceWith('/login?r=garden-tools%3Fpage%3D2'));
    });
});
