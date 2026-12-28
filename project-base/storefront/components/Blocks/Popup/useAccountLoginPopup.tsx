import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useSessionStore } from 'store/useSessionStore';
import { getStringWithoutLeadingSlash } from 'utils/parsing/stringWIthoutSlash';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

// The login page offers the same form, so a visitor whose popup chunk cannot be loaded is sent there.
// next/dynamic remembers the failure, so the trigger keeps leading to the login page until a full page load.
const AccountLoginPopupLoadFailure: FC = () => {
    const router = useRouter();
    const { url } = useDomainConfig();
    const closePortalContent = useSessionStore((s) => s.closePortalContent);
    const [loginUrl] = getInternationalizedStaticUrls(['/login'], url);

    useEffect(() => {
        // As the popup would, the login page returns the visitor to the page they logged in from.
        const pageToReturnTo = getStringWithoutLeadingSlash(router.asPath);
        const returnQuery = pageToReturnTo.length > 0 ? `?r=${encodeURIComponent(pageToReturnTo)}` : '';

        closePortalContent();
        void router.push(`${loginUrl}${returnQuery}`);
    }, []);

    return null;
};

const AccountLoginPopup = dynamic(
    () => import('./AccountLoginPopup').then((component) => component.AccountLoginPopup),
    { ssr: false, loading: ({ error }) => (error ? <AccountLoginPopupLoadFailure /> : null) },
);

const preloadAccountLoginPopup = () => {
    // A failed preload stays silent: opening the popup loads it again and handles a repeated failure.
    void import('./AccountLoginPopup').catch(() => undefined);
};

export const useAccountLoginPopup = (loginFormName: string) => {
    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);
    const isAccountLoginPopupOpen = useSessionStore((s) => s.portalContent?.type === AccountLoginPopup);

    const openAccountLoginPopup = () => updatePortalContent(<AccountLoginPopup loginFormName={loginFormName} />);

    return { isAccountLoginPopupOpen, openAccountLoginPopup, preloadAccountLoginPopup };
};
