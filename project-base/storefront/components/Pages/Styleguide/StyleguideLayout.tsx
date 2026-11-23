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

            <div className="bg-background-default flex min-h-screen flex-col">
                <AccessibilityNavigation simpleHeader />

                <header className="z-above border-border-less bg-background-default vl:px-8 sticky top-0 flex h-14 items-center gap-4 border-b px-5">
                    <ExtendedNextLink
                        aria-label={t('Go to homepage', { ns: 'accessibility' })}
                        className="rounded-detail shrink-0"
                        href="/"
                        type="homepage"
                    >
                        <Image priority alt="Shopsys.com" className="h-6 w-auto" src={logo} />
                    </ExtendedNextLink>

                    <span className="border-border-less hidden border-l pl-4 text-sm font-semibold sm:block">
                        Styleguide
                    </span>

                    <div className="ml-auto">
                        <StyleguideViewportInfo />
                    </div>
                </header>

                <div className="vl:grid vl:grid-cols-[16rem_minmax(0,1fr)] flex flex-1 flex-col">
                    {navigation}

                    <main
                        aria-label="Styleguide"
                        className="vl:px-12 vl:py-16 min-w-0 px-5 py-12 focus-visible:outline-hidden xl:px-16"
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
