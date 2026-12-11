import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useRouter } from 'next/router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useSessionStore } from 'store/useSessionStore';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getStringFromUrlQuery } from 'utils/parsing/getStringFromUrlQuery';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

export const RouteTitle: FC<{ title: string; isReady: boolean }> = ({ title, isReady }) => {
    const isPageLoading = useSessionStore((s) => s.isPageLoading);
    const previousTitle = useSessionStore((s) => s.titleBeforeShallowNavigation);
    const titleRef = useRef<HTMLParagraphElement>(null);
    const shouldFocusPageTitle = useSessionStore((s) => s.shouldFocusPageTitle);
    const updatePageLoadingState = useSessionStore((s) => s.updatePageLoadingState);

    useEffect(() => {
        if (isPageLoading || !isReady || !title) {
            return;
        }

        if (shouldFocusPageTitle) {
            updatePageLoadingState({ shouldFocusPageTitle: false });
            titleRef.current?.focus({ preventScroll: true });
        } else if (previousTitle !== null && title !== previousTitle) {
            updatePageLoadingState({
                titleBeforeShallowNavigation: null,
                shallowNavigationAnnouncement: title,
            });
        }
    }, [isPageLoading, isReady, previousTitle, shouldFocusPageTitle, title, updatePageLoadingState]);

    return (
        <p className="sr-only" data-route-title={title || !isReady ? true : undefined} ref={titleRef} tabIndex={-1}>
            {title}
        </p>
    );
};

export const RouteAnnouncer: FC = () => {
    const { t } = useTranslation();
    const { asPath, query } = useRouter();
    const { url } = useDomainConfig();
    const isPageLoading = useSessionStore((s) => s.isPageLoading);
    const shallowAnnouncement = useSessionStore((s) => s.shallowNavigationAnnouncement);
    const hadClientSideNavigation = useSessionStore((s) => s.hadClientSideNavigation);
    const [initialMessage, setInitialMessage] = useState('');

    const onInitialAnnounce = useEffectEvent(() => {
        const orderHash = getStringFromUrlQuery(query.urlHash);
        const [orderDetailUrl] = getInternationalizedStaticUrls(
            [{ url: '/order-detail/:urlHash', param: orderHash }],
            url,
        );
        const toast = document.querySelector<HTMLElement>(
            '[data-tid="toast_success"], [data-tid="toast_error"], [data-tid="toast_warning"]',
        );

        if (toast) {
            toast.setAttribute('tabindex', '-1');
            toast.focus();
        } else if (orderHash && asPath.split(/[?#]/)[0] === orderDetailUrl && !window.location.hash) {
            if (document.activeElement === document.body) {
                useSessionStore.getState().updatePageLoadingState({ shouldFocusPageTitle: true });
            }
        } else if (document.title) {
            setInitialMessage(t('You are on {{pageTitle}} page', { ns: 'accessibility', pageTitle: document.title }));
        }
    });

    useEffect(() => {
        onInitialAnnounce();
    }, []);

    const message = isPageLoading ? t('Page loading', { ns: 'accessibility' }) : shallowAnnouncement;

    return (
        <div aria-atomic="true" aria-live="polite" className="sr-only" role="status">
            {hadClientSideNavigation ? message : initialMessage}
        </div>
    );
};
