import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { getLinkClassName } from 'components/Basic/Link/linkUtils';
import { useGetNewTabAriaLabel } from 'components/Basic/Link/NewTabHint';
import { getCouldNotFindUserConsentPolicyArticleUrl } from 'components/Blocks/UserConsent/userConsentUtils';
import { Button } from 'components/Forms/Button/Button';
import { FooterContainer } from 'components/Layout/Footer/FooterContainer';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { FOOTER_THEME, Theme } from 'config/theme';
import { TIDs } from 'cypress/tids';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { twMergeCustom } from 'utils/twMerge';
import logo from '/public/images/shopsys-logo.svg';
import invertedLogo from '/public/images/shopsys-logo-inverted.svg';

type FooterCopyrightProps = {
    // the styleguide previews the footer in both themes; the site uses the configured one
    theme?: Theme;
};

export const FooterCopyright: FC<FooterCopyrightProps> = ({ theme = FOOTER_THEME }) => {
    const { t } = useTranslation();
    const getNewTabAriaLabel = useGetNewTabAriaLabel();
    const { url } = useDomainConfig();
    const [settingsResponse] = useSettingsQuery();
    const [userConsentUrl] = getInternationalizedStaticUrls(['/user-consent'], url);
    const currentYear = new Date().getFullYear();

    const handleBackToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <FooterContainer>
            <div className="flex flex-col items-center gap-5 lg:gap-2">
                <div
                    className="text-footer-foreground flex w-full items-center justify-center text-center text-sm"
                    data-tid={TIDs.footer_copyright}
                >
                    {t('footerCopyright', { currentYear })}
                </div>

                <div className="text-footer-foreground flex items-center justify-center gap-1.5 text-sm">
                    {t('Customized E-shop by')}

                    <a
                        aria-label={getNewTabAriaLabel(t('Visit Shopsys.com', { ns: 'accessibility' }), '_blank')}
                        data-tid={TIDs.footer_logo}
                        href="https://www.shopsys.com"
                        rel="noreferrer"
                        tabIndex={0}
                        target="_blank"
                    >
                        <Image alt="" height="24" src={theme === 'dark' ? invertedLogo : logo} />
                    </a>
                </div>

                {!getCouldNotFindUserConsentPolicyArticleUrl(settingsResponse) && (
                    <ExtendedNextLink
                        aria-label={t('Update your consent. Go to user consent update page', { ns: 'accessibility' })}
                        className={twMergeCustom(
                            getLinkClassName(),
                            'text-footer-link hover:text-footer-link-hovered active:text-footer-link-hovered text-sm',
                        )}
                        href={userConsentUrl}
                        skeletonType="user-consent"
                        title={t('User consent page')}
                    >
                        {t('Update your consent')}
                    </ExtendedNextLink>
                )}

                <Button
                    aria-label={t('Go to top of the page', { ns: 'accessibility' })}
                    className="vl:hidden w-auto"
                    variant={theme === 'dark' ? 'inverted' : 'ghost'}
                    onClick={handleBackToTop}
                >
                    {t('Back to top')}
                </Button>
            </div>
        </FooterContainer>
    );
};
