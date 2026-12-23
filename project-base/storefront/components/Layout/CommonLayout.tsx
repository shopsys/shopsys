import { BreadcrumbsMetadata } from 'components/Basic/Head/BreadcrumbsMetadata';
import { SeoMeta } from 'components/Basic/Head/SeoMeta';
import { Adverts } from 'components/Blocks/Adverts/Adverts';
import { SkeletonManager } from 'components/Blocks/Skeleton/SkeletonManager';
import { FOOTER_THEME, HEADER_THEME } from 'config/theme';
import { TIDs } from 'cypress/tids';
import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import { TypeHreflangLinksFragment } from 'graphql/requests/hreflangLinks/fragments/HreflangLinksFragment.generated';
import { TypeImageFragment } from 'graphql/requests/images/fragments/ImageFragment.generated';
import { useNavigationQuery } from 'graphql/requests/navigation/queries/NavigationQuery.generated';
import { TypeSeoAttributesFragment } from 'graphql/requests/seo/fragments/SeoAttributesFragment.generated';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { type ReactNode, useEffect, useRef } from 'react';
import { PageType } from 'store/slices/createPageLoadingStateSlice';
import { useSessionStore } from 'store/useSessionStore';
import { FriendlyPagesTypesKey } from 'types/friendlyUrl';
import { MetaRobotsContent, OgTypeEnum } from 'types/seo';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { CanonicalQueryParameters } from 'utils/seo/generateCanonicalUrl';
import { useSeo } from 'utils/seo/useSeo';
import { Breadcrumbs } from './Breadcrumbs/Breadcrumbs';
import { DeferredFooter } from './Footer/DeferredFooter';
import { DeferredNewsletterForm } from './Footer/NewsletterForm/DeferredNewsletterForm';
import { AccessibilityNavigation } from './Header/AccessibilityNavigation/AccessibilityNavigation';
import { Header } from './Header/Header';
import { DeferredNavigation } from './Header/Navigation/DeferredNavigation';
import { useDesktopFixedHeader } from './hooks/useDesktopFixedHeader';
import { MobileBottomLayer } from './MobileBottomLayer/MobileBottomLayer';
import { NotificationBars } from './NotificationBars/NotificationBars';

const FixedHeader = dynamic(() => import('./Header/FixedHeader').then((component) => component.FixedHeader), {
    ssr: false,
});

const getCurrentHashTarget = (): HTMLElement | null => {
    const hash = window.location.hash.slice(1);

    if (!hash) {
        return null;
    }

    try {
        return document.getElementById(decodeURIComponent(hash));
    } catch {
        return document.getElementById(hash);
    }
};

export type CommonLayoutProps = {
    seo?: TypeSeoAttributesFragment | null;
    defaultTitle?: string | null;
    defaultDescription?: string | null;
    defaultMetaRobots?: MetaRobotsContent;
    breadcrumbs?: TypeBreadcrumbFragment[];
    breadcrumbsType?: FriendlyPagesTypesKey;
    canonicalQueryParams?: CanonicalQueryParameters;
    hreflangLinks?: TypeHreflangLinksFragment[];
    paginationTotalCount?: number;
    paginationPageSize?: number;
    isFetchingData?: boolean;
    pageTypeOverride?: PageType;
    ogType?: OgTypeEnum | undefined;
    ogImage?: TypeImageFragment | null;
    bottomContent?: ReactNode;
};

export const CommonLayout: FC<CommonLayoutProps> = ({
    children,
    seo,
    defaultDescription,
    defaultTitle,
    defaultMetaRobots,
    breadcrumbs,
    breadcrumbsType,
    canonicalQueryParams,
    hreflangLinks,
    paginationTotalCount,
    paginationPageSize,
    isFetchingData,
    pageTypeOverride,
    ogType,
    ogImage,
    bottomContent,
}) => {
    const { t } = useTranslation();
    const { isNoindex, hreflangLinks: seoPageLinks } = useSeo({ seo, defaultMetaRobots });
    const languageLinks = seoPageLinks ?? hreflangLinks;
    const isPageLoading = useSessionStore((s) => s.isPageLoading);
    const setIsUserMenuOpen = useSessionStore((s) => s.setIsUserMenuOpen);
    const router = useRouter();
    const siteHeaderRef = useRef<HTMLElement>(null);
    const correctedHashUrlRef = useRef<string | null>(null);
    const { fixedHeaderHeight, fixedHeaderRef, isDesktop, isFixedHeaderVisible, showDesktopFixedHeader } =
        useDesktopFixedHeader(siteHeaderRef);
    const [{ data: navigationData, fetching: isNavigationFetching }] = useNavigationQuery();
    const isOriginalHeaderHidden = isDesktop && showDesktopFixedHeader;

    useEffect(() => {
        if (showDesktopFixedHeader) {
            setIsUserMenuOpen(false);
        }
    }, [setIsUserMenuOpen, showDesktopFixedHeader]);

    useEffect(() => {
        if (!isDesktop || fixedHeaderHeight === 0 || isPageLoading || isFetchingData) {
            return undefined;
        }

        const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        const hashTarget = getCurrentHashTarget();

        if (!hashTarget) {
            correctedHashUrlRef.current = null;

            return undefined;
        }

        if (correctedHashUrlRef.current === currentUrl) {
            return undefined;
        }

        correctedHashUrlRef.current = currentUrl;
        const animationFrameId = window.requestAnimationFrame(() => hashTarget.scrollIntoView({ block: 'start' }));

        return () => window.cancelAnimationFrame(animationFrameId);
    }, [fixedHeaderHeight, isDesktop, isFetchingData, isPageLoading, router.asPath]);

    return (
        <>
            {!!breadcrumbs?.length && !isNoindex && <BreadcrumbsMetadata breadcrumbs={breadcrumbs} />}
            <SeoMeta
                canonicalQueryParams={canonicalQueryParams}
                defaultDescription={defaultDescription}
                defaultHreflangLinks={hreflangLinks}
                defaultMetaRobots={defaultMetaRobots}
                defaultTitle={defaultTitle}
                isTitleReady={!isFetchingData}
                ogImage={ogImage}
                ogType={ogType}
                paginationPageSize={paginationPageSize}
                paginationTotalCount={paginationTotalCount}
                seo={seo}
            />

            <div className="vl:pb-0 flex h-full min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))]">
                <AccessibilityNavigation />

                <NotificationBars />

                {isDesktop && (
                    <FixedHeader
                        fixedHeaderRef={fixedHeaderRef}
                        hreflangLinks={languageLinks}
                        isVisible={isFixedHeaderVisible}
                        navigation={navigationData?.navigation}
                    />
                )}

                <header
                    data-header-theme={HEADER_THEME}
                    data-tid={TIDs.site_header}
                    className="bg-header-background focus-visible:outline-hidden"
                    id="site-header"
                    inert={isOriginalHeaderHidden || undefined}
                    ref={siteHeaderRef}
                    tabIndex={-1}
                >
                    <Header hreflangLinks={languageLinks} />
                    <DeferredNavigation
                        isDesktop={isDesktop}
                        isNavigationFetching={isNavigationFetching}
                        navigation={navigationData?.navigation}
                    />
                </header>

                <main
                    className="scroll-mt-fixed-header mt-4 mb-10 flex flex-col focus-visible:outline-hidden"
                    id="main-content"
                    tabIndex={-1}
                    aria-label={
                        defaultTitle
                            ? t('Main content: {{pageTitle}}', { ns: 'accessibility', pageTitle: defaultTitle })
                            : t('Main content', { ns: 'accessibility' })
                    }
                >
                    {!isPageLoading && !isFetchingData && (
                        <Adverts withWebline className="mb-4" positionName="header" />
                    )}

                    <SkeletonManager
                        isFetchingData={isFetchingData}
                        isPageLoading={isPageLoading}
                        pageTypeOverride={pageTypeOverride}
                    >
                        {!!breadcrumbs && <Breadcrumbs breadcrumbs={breadcrumbs} type={breadcrumbsType} />}
                        {children}
                    </SkeletonManager>

                    {!isPageLoading && !isFetchingData && (
                        <Adverts withWebline className="mt-10" positionName="footer" />
                    )}
                </main>

                <footer
                    data-footer-theme={FOOTER_THEME}
                    data-tid={TIDs.site_footer}
                    aria-label={t('Site information and navigation', { ns: 'accessibility' })}
                    className="bg-footer-background text-footer-foreground mt-auto h-fit"
                >
                    <DeferredNewsletterForm />

                    <DeferredFooter />
                </footer>
            </div>

            <MobileBottomLayer>{!isPageLoading && !isFetchingData && bottomContent}</MobileBottomLayer>
        </>
    );
};
