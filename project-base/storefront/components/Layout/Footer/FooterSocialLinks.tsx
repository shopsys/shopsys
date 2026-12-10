import { FacebookIcon } from 'components/Basic/Icon/FacebookIcon';
import { InstagramIcon } from 'components/Basic/Icon/InstagramIcon';
import { YoutubeIcon } from 'components/Basic/Icon/YoutubeIcon';
import { useGetNewTabAriaLabel } from 'components/Basic/Link/NewTabHint';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

export const FooterSocialLinks: FC = ({ className }) => {
    const { t } = useTranslation();
    const getNewTabAriaLabel = useGetNewTabAriaLabel();

    const socialLinks = [
        {
            name: 'Instagram',
            ariaLabel: t('Go to Instagram', { ns: 'accessibility' }),
            href: 'https://example.com/demo-shop/instagram',
            Icon: InstagramIcon,
        },
        {
            name: 'Facebook',
            ariaLabel: t('Go to Facebook', { ns: 'accessibility' }),
            href: 'https://example.com/demo-shop/facebook',
            Icon: FacebookIcon,
        },
        {
            name: 'Youtube',
            ariaLabel: t('Go to Youtube', { ns: 'accessibility' }),
            href: 'https://example.com/demo-shop/youtube',
            Icon: YoutubeIcon,
        },
    ];

    // each 24px icon sits in a 40px link to be easy to tap, the negative margin keeps the icons where they were
    return (
        <div className={twMergeCustom('-m-2 flex', className)} data-tid={TIDs.footer_social_links}>
            {socialLinks.map(({ name, ariaLabel, href, Icon }) => (
                <Tooltip key={name} label={name}>
                    <a
                        aria-label={getNewTabAriaLabel(ariaLabel, '_blank')}
                        className="rounded-detail text-footer-foreground-less hover:text-footer-foreground flex size-10 items-center justify-center"
                        href={href}
                        rel="noopener"
                        tabIndex={0}
                        target="_blank"
                    >
                        <Icon className="size-6" />
                    </a>
                </Tooltip>
            ))}
        </div>
    );
};
