import { Webline } from 'components/Layout/Webline/Webline';
import { TIDs } from 'cypress/tids';
import { TypeHreflangLinksFragment } from 'graphql/requests/hreflangLinks/fragments/HreflangLinksFragment.generated';
import dynamic from 'next/dynamic';
import { useMediaMin } from 'utils/ui/useMediaMin';
import { DeferredAutocompleteSearch } from './AutocompleteSearch/DeferredAutocompleteSearch';
import { DeferredCartInHeader } from './Cart/DeferredCartInHeader';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo/Logo';
import { DeferredMenuIconic } from './MenuIconic/DeferredMenuIconic';

const HeaderContact = dynamic(() => import('./Contact/HeaderContact').then((component) => component.HeaderContact));

type HeaderProps = {
    hreflangLinks?: TypeHreflangLinksFragment[];
    simpleHeader?: boolean;
};

export const Header: FC<HeaderProps> = ({ hreflangLinks, simpleHeader }) => {
    const isDesktop = useMediaMin('vl');

    return (
        <Webline>
            {simpleHeader ? (
                <div className="flex items-center py-3 lg:py-7.5" data-tid={TIDs.header}>
                    <Logo />

                    <HeaderContact />
                </div>
            ) : (
                <div
                    className="group/header vl:gap-x-7 vl:pt-6 vl:pb-1 flex flex-wrap items-center gap-y-3 pt-3 pb-3"
                    data-tid={TIDs.header}
                >
                    <Logo />

                    <div className="vl:relative vl:order-2 vl:block vl:max-w-100 vl:flex-1 order-6 hidden h-12 w-full transition xl:ml-12">
                        <DeferredAutocompleteSearch isDesktop={isDesktop} />
                    </div>

                    <div className="vl:flex order-2 ml-auto hidden">
                        <DeferredMenuIconic isDesktop={isDesktop} />
                    </div>

                    <LanguageSwitcher hreflangLinks={hreflangLinks} />

                    <DeferredCartInHeader isDesktop={isDesktop} />
                </div>
            )}
        </Webline>
    );
};
