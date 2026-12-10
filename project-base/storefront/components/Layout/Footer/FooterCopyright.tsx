import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { NewTabHint } from 'components/Basic/Link/NewTabHint';
import { getCouldNotFindUserConsentPolicyArticleUrl } from 'components/Blocks/UserConsent/userConsentUtils';
import { Button } from 'components/Forms/Button/Button';
import { FOOTER_LINK_CLASS_NAME, FOOTER_MUTED_TEXT_CLASS_NAME } from 'components/Layout/Footer/footerUtils';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { FOOTER_THEME, Theme } from 'config/theme';
import { TIDs } from 'cypress/tids';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { twMergeCustom } from 'utils/twMerge';
import logo from '/public/images/shopsys-logo.svg';
import invertedLogo from '/public/images/shopsys-logo-inverted.svg';

type FooterCopyrightProps = {
    // the styleguide previews the footer in both themes; the site uses the configured one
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

    // the copyright with the legal links on the left, the Shopsys signature on the right; on a phone they stack centred
    return (
        <div
            className={twMergeCustom(
                'flex flex-col items-center gap-3 py-6 lg:flex-row lg:flex-wrap lg:justify-between lg:gap-x-8',
                FOOTER_MUTED_TEXT_CLASS_NAME,
                className,
            )}
        >
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 lg:justify-start">
                <span data-tid={TIDs.footer_copyright}>{t('footerCopyright', { currentYear })}</span>

                {!!termsAndConditionsArticleUrl && (
                    <ExtendedNextLink
                        className={FOOTER_LINK_CLASS_NAME}
                        href={termsAndConditionsArticleUrl}
                        type="article"
                    >
                        {t('Terms and conditions')}
                    </ExtendedNextLink>
                )}

                {!!privacyPolicyArticleUrl && (
                    <ExtendedNextLink className={FOOTER_LINK_CLASS_NAME} href={privacyPolicyArticleUrl} type="article">
                        {t('Privacy policy')}
                    </ExtendedNextLink>
                )}

                {!getCouldNotFindUserConsentPolicyArticleUrl(settingsResponse) && (
                    <ExtendedNextLink
                        className={FOOTER_LINK_CLASS_NAME}
                        href={userConsentUrl}
                        skeletonType="user-consent"
                        title={t('User consent page')}
                    >
                        {t('Cookie settings')}
                    </ExtendedNextLink>
                )}
            </div>

            {/* the whole signature is the link, so the target is larger and its name matches the visible text */}
            <a
                className={twJoin(FOOTER_LINK_CLASS_NAME, 'flex items-center gap-1.5 py-0.5')}
                data-tid={TIDs.footer_logo}
                href="https://www.shopsys.com"
                rel="noreferrer"
                tabIndex={0}
                target="_blank"
            >
                {t('Customized E-shop by')}
                <Image alt="Shopsys" height="20" src={theme === 'dark' ? invertedLogo : logo} />
                <NewTabHint />
            </a>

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
