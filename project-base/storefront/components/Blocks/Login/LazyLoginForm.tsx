import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { getLoginPathWithRedirect } from 'utils/auth/getLoginPathWithRedirect';
import { LoginFormSkeleton } from './LoginFormSkeleton';

// The login page offers the same form, so a visitor whose form chunk cannot be loaded is sent there.
// next/dynamic remembers the failure, so the popup keeps leading to the login page until a full page load.
const LoginFormLoadFailure: FC = () => {
    const router = useRouter();
    const { url } = useDomainConfig();

    const redirectToLoginPage = () => {
        // As the popup would, the login page returns the visitor to the page they logged in from.
        void router.push(getLoginPathWithRedirect(router.asPath, url));
    };

    useEffect(redirectToLoginPage, []);

    return <LoginFormSkeleton />;
};

export const LazyLoginForm = dynamic(() => import('./LoginForm').then((component) => component.LoginForm), {
    ssr: false,
    loading: ({ error }) => (error ? <LoginFormLoadFailure /> : <LoginFormSkeleton />),
});

export const preloadLoginForm = () => {
    // A failed preload stays silent: rendering the form loads it again and handles a repeated failure.
    void import('./LoginForm').catch(() => undefined);
};
