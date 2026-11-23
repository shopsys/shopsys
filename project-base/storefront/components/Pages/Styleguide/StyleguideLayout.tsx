import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { SeoMeta } from 'components/Basic/Head/SeoMeta';
import { Image } from 'components/Basic/Image/Image';
import { AccessibilityNavigation } from 'components/Layout/Header/AccessibilityNavigation/AccessibilityNavigation';
import { ReactNode } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import logo from '/public/images/logo-light.svg';
import { StyleguideViewportInfo } from './StyleguideViewportInfo';

type StyleguideLayoutProps = {
    navigation: ReactNode;
};

/**
 * A page of its own instead of the shop layout: without the shop header, footer and notification bars, the components
 * on show are the only thing on the page. A thin bar keeps the way back to the shop and the current viewport in view.
 */
export const StyleguideLayout: FC<StyleguideLayoutProps> = ({ children, navigation }) => {
    const { t } = useTranslation();

    return (
        <>
            <SeoMeta defaultTitle="Styleguide" />

            <div className="flex min-h-screen flex-col bg-background-default">
                <AccessibilityNavigation simpleHeader />

                <header className="sticky top-0 z-above flex h-14 items-center gap-4 border-border-less border-b bg-background-default px-5 vl:px-8">
                    <ExtendedNextLink
                        aria-label={t('Go to homepage', { ns: 'accessibility' })}
                        className="shrink-0 rounded-detail"
                        href="/"
                        type="homepage"
                    >
                        <Image priority alt="Shopsys.com" className="h-6 w-auto" src={logo} />
                    </ExtendedNextLink>

                    <span className="hidden border-border-less border-l pl-4 font-semibold text-sm sm:block">
                        Styleguide
                    </span>

                    <div className="ml-auto">
                        <StyleguideViewportInfo />
                    </div>
                </header>

                <div className="flex vl:grid flex-1 vl:grid-cols-[16rem_minmax(0,1fr)] flex-col">
                    {navigation}

                    <main
                        aria-label="Styleguide"
                        className="min-w-0 px-5 vl:px-12 py-12 vl:py-16 focus-visible:outline-hidden xl:px-16"
                        id="main-content"
                        tabIndex={-1}
                    >
                        <div className="mx-auto flex max-w-6xl flex-col gap-24">{children}</div>
                    </main>
                </div>
            </div>
        </>
    );
};
