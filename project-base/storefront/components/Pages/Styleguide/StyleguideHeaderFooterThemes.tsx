import { SkeletonModuleCartInHeader } from 'components/Blocks/Skeleton/SkeletonModuleCartInHeader';
import { SearchInput } from 'components/Forms/TextInput/SearchInput';
import { FooterCopyright } from 'components/Layout/Footer/FooterCopyright';
import { FooterExtras } from 'components/Layout/Footer/FooterExtras';
import { FooterMenu } from 'components/Layout/Footer/FooterMenu';
import { useFooterArticles } from 'components/Layout/Footer/footerUtils';
import { Logo } from 'components/Layout/Header/Logo/Logo';
import { MenuIconicPlaceholder } from 'components/Layout/Header/MenuIconic/MenuIconicPlaceholder';
import { NavigationPlaceholder } from 'components/Layout/Header/Navigation/NavigationPlaceholder';
import { FOOTER_THEME, HEADER_THEME, Theme } from 'config/theme';
import { useNavigationQuery } from 'graphql/requests/navigation/queries/NavigationQuery.generated';
import { useState } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { StyleguideSubSection } from './StyleguideElements';

const THEMES: Theme[] = ['dark', 'light'];

const getThemeDescription = (theme: Theme, configuredTheme: Theme) =>
    theme === configuredTheme ? 'Used on this site.' : 'Turn it on in config/theme.ts.';

/**
 * The search field of the header without the autocomplete, so typing does not open the results over the page.
 */
const StyleguideHeaderSearch: FC<{ theme: Theme }> = ({ theme }) => {
    const { t } = useTranslation();
    const [searchValue, setSearchValue] = useState('');

    return (
        <SearchInput
            ariaLabelForSearchButton={t('Go to search page', { ns: 'accessibility' })}
            className="w-full border-header-search"
            inputId={`styleguide-${theme}-header-search`}
            label={t('Write what you are looking for...')}
            shouldShowSpinnerInInput={false}
            value={searchValue}
            onChange={(event) => setSearchValue(event.currentTarget.value)}
            onClear={() => setSearchValue('')}
        />
    );
};

/**
 * The header and the footer in both themes, built from the real components with the navigation and footer articles
 * of this site, so a project sees its own content in the theme it does not use yet. The header uses the static
 * versions of the search and the menu: they react to hover and focus, but open no results or dropdowns.
 */
export const StyleguideHeaderFooterThemes: FC = () => {
    const [{ data: navigationData }] = useNavigationQuery();
    const footerArticles = useFooterArticles();

    return (
        <div className="flex flex-col gap-10">
            {THEMES.map((theme) => (
                <StyleguideSubSection
                    key={`header-${theme}`}
                    description={getThemeDescription(theme, HEADER_THEME)}
                    title={`Header: ${theme}`}
                >
                    <div
                        className="overflow-hidden rounded-card border border-border-less bg-header-background"
                        data-header-theme={theme}
                    >
                        <div className="flex flex-wrap items-center vl:gap-x-7 gap-y-3 px-5 pt-3 vl:pt-6 pb-3 vl:pb-1">
                            <Logo theme={theme} />

                            <div className="order-6 vl:order-2 vl:block hidden h-12 w-full vl:max-w-100 vl:flex-1">
                                <StyleguideHeaderSearch theme={theme} />
                            </div>

                            <div className="order-2 ml-auto vl:flex hidden">
                                <MenuIconicPlaceholder />
                            </div>

                            <SkeletonModuleCartInHeader />
                        </div>

                        <div className="px-5">
                            <NavigationPlaceholder
                                id={`styleguide-${theme}-header-navigation`}
                                navigation={navigationData?.navigation}
                            />
                        </div>
                    </div>
                </StyleguideSubSection>
            ))}

            {THEMES.map((theme) => (
                <StyleguideSubSection
                    key={`footer-${theme}`}
                    description={getThemeDescription(theme, FOOTER_THEME)}
                    title={`Footer: ${theme}`}
                >
                    <div
                        className="overflow-hidden rounded-card border border-border-less bg-footer-background text-footer-foreground"
                        data-footer-theme={theme}
                    >
                        <FooterMenu footerArticles={footerArticles} />

                        <FooterExtras />

                        <FooterCopyright theme={theme} />
                    </div>
                </StyleguideSubSection>
            ))}
        </div>
    );
};
