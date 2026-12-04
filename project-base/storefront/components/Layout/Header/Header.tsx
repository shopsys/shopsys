import { Webline } from 'components/Layout/Webline/Webline';
import { TIDs } from 'cypress/tids';
import { TypeHreflangLink } from 'graphql/types';
import dynamic from 'next/dynamic';
import { useMediaMin } from 'utils/ui/useMediaMin';
import { DeferredAutocompleteSearch } from './AutocompleteSearch/DeferredAutocompleteSearch';
import { DeferredCartInHeader } from './Cart/DeferredCartInHeader';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo/Logo';
import { DeferredMenuIconic } from './MenuIconic/DeferredMenuIconic';

const HeaderContact = dynamic(() => import('./Contact/HeaderContact').then((component) => component.HeaderContact));

type HeaderProps = {
    hreflangLinks?: TypeHreflangLink[];
    simpleHeader?: boolean;
};

export const Header: FC<HeaderProps> = ({ hreflangLinks, simpleHeader }) => {
    const isDesktop = useMediaMin('vl');

    return (
        <Webline>
            {simpleHeader ? (
                <div className="flex items-center py-3 lg:py-7.5" data-tid={TIDs.header}>
                    <Logo />

                    <LanguageSwitcher hreflangLinks={hreflangLinks} />

                    <HeaderContact />
                </div>
            ) : (
                <div
                    className="group/header flex flex-wrap items-center vl:gap-x-7 gap-y-3 pt-3 vl:pt-6 pb-3 vl:pb-1"
                    data-tid={TIDs.header}
                >
                    <Logo />

                    <div className="vl:relative order-6 vl:order-2 vl:block hidden h-12 w-full vl:max-w-100 vl:flex-1 transition xl:ml-12">
                        <DeferredAutocompleteSearch isDesktop={isDesktop} />
                    </div>

                    <div className="order-2 ml-auto vl:flex hidden">
                        <DeferredMenuIconic isDesktop={isDesktop} />
                    </div>

                    <LanguageSwitcher hreflangLinks={hreflangLinks} />

                    <DeferredCartInHeader isDesktop={isDesktop} />
                </div>
            )}
        </Webline>
    );
};
