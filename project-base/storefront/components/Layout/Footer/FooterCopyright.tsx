import { Image } from 'components/Basic/Image/Image';
import { getCouldNotFindUserConsentPolicyArticleUrl } from 'components/Blocks/UserConsent/userConsentUtils';
import { Button } from 'components/Forms/Button/Button';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { FOOTER_THEME, Theme } from 'config/theme';
import { TIDs } from 'cypress/tids';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { twMergeCustom } from 'utils/twMerge';
import logo from '/public/images/shopsys-logo.svg';
import invertedLogo from '/public/images/shopsys-logo-inverted.svg';
import { FooterLink } from './FooterLink';

type FooterCopyrightProps = {
    // the styleguide shows both themes; the site uses the configured one
    theme?: Theme;
};

export const FooterCopyright: FC<FooterCopyrightProps> = ({ theme = FOOTER_THEME, className }) => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [settingsResponse] = useSettingsQuery();
    const [userConsentUrl] = getInternationalizedStaticUrls(['/user-consent'], url);
    const termsAndConditionsArticleUrl = settingsResponse.data?.settings?.termsAndConditionsArticleUrl;
    const privacyPolicyArticleUrl = settingsResponse.data?.settings?.privacyPolicyArticleUrl;
    const currentYear = new Date().getFullYear();

    const handleBackToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div
            className={twMergeCustom(
                'flex flex-col items-center gap-3 py-6 text-footer-foreground-less text-sm leading-5 lg:flex-row lg:flex-wrap lg:justify-between lg:gap-x-8',
                className,
            )}
        >
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 lg:justify-start">
                <span data-tid={TIDs.footer_copyright}>{t('footerCopyright', { currentYear })}</span>

                {!!termsAndConditionsArticleUrl && (
                    <FooterLink href={termsAndConditionsArticleUrl} type="article">
                        {t('Terms and conditions')}
                    </FooterLink>
                )}

                {!!privacyPolicyArticleUrl && (
                    <FooterLink href={privacyPolicyArticleUrl} type="article">
                        {t('Privacy policy')}
                    </FooterLink>
                )}

                {!getCouldNotFindUserConsentPolicyArticleUrl(settingsResponse) && (
                    <FooterLink href={userConsentUrl} skeletonType="user-consent" title={t('User consent page')}>
                        {t('Cookie settings')}
                    </FooterLink>
                )}
            </div>

            {/* the whole signature is the link, so its accessible name matches the visible text */}
            <FooterLink
                className="flex items-center gap-1.5 py-0.5"
                href="https://www.shopsys.com"
                rel="noreferrer"
                target="_blank"
                tid={TIDs.footer_logo}
            >
                {t('Customized E-shop by')}
                <Image alt="Shopsys" height="20" src={theme === 'dark' ? invertedLogo : logo} />
            </FooterLink>

            <Button
                aria-label={t('Go to top of the page', { ns: 'accessibility' })}
                className="vl:hidden w-auto"
                variant={theme === 'dark' ? 'inverted' : 'ghost'}
                onClick={handleBackToTop}
            >
                {t('Back to top')}
            </Button>
        </div>
    );
};
