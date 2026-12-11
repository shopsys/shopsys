import { useRouter } from 'next/router';
import { ReactNode, useEffect, useEffectEvent, useRef } from 'react';
import { useSessionStore } from 'store/useSessionStore';

export const RouteAccessibilityManager: FC<{ children: ReactNode }> = ({ children }) => {
    const router = useRouter();
    const previousTitle = useRef<string | null>(null);
    const updatePageLoadingState = useSessionStore((s) => s.updatePageLoadingState);

    const handleRouteChangeStart = useEffectEvent((_url: string, { shallow }: { shallow: boolean }) => {
        previousTitle.current = shallow ? document.title : null;
        updatePageLoadingState({
            hadClientSideNavigation: true,
            ...(!shallow && { isPageLoading: true }),
            shouldFocusPageTitle: !shallow,
            titleBeforeShallowNavigation: null,
            shallowNavigationAnnouncement: '',
        });
    });

    const handleRouteChangeComplete = useEffectEvent((_url: string, { shallow }: { shallow: boolean }) => {
        updatePageLoadingState({
            isPageLoading: false,
            titleBeforeShallowNavigation: shallow ? previousTitle.current : null,
        });
    });

    const handleRouteChangeError = useEffectEvent((_err: Error, _url: string, options: { shallow: boolean }) => {
        const { shallow } = options;

        if (shallow) {
            return;
        }

        updatePageLoadingState({
            isPageLoading: false,
            shouldFocusPageTitle: false,
        });
    });

    const cancelPendingFocus = useEffectEvent(() => {
        if (useSessionStore.getState().shouldFocusPageTitle) {
            updatePageLoadingState({ shouldFocusPageTitle: false });
        }
    });

    useEffect(() => {
        document.addEventListener('focusin', cancelPendingFocus, true);
        document.addEventListener('pointerdown', cancelPendingFocus, true);
        document.addEventListener('keydown', cancelPendingFocus, true);
        router.events.on('routeChangeStart', handleRouteChangeStart);
        router.events.on('routeChangeComplete', handleRouteChangeComplete);
        router.events.on('routeChangeError', handleRouteChangeError);

        return () => {
            document.removeEventListener('focusin', cancelPendingFocus, true);
            document.removeEventListener('pointerdown', cancelPendingFocus, true);
            document.removeEventListener('keydown', cancelPendingFocus, true);
            router.events.off('routeChangeStart', handleRouteChangeStart);
            router.events.off('routeChangeComplete', handleRouteChangeComplete);
            router.events.off('routeChangeError', handleRouteChangeError);
        };
    }, [router.events]);

    return <>{children}</>;
};
