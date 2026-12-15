import { FacebookIcon } from 'components/Basic/Icon/FacebookIcon';
import { InstagramIcon } from 'components/Basic/Icon/InstagramIcon';
import { YoutubeIcon } from 'components/Basic/Icon/YoutubeIcon';
import { useGetNewTabAriaLabel } from 'components/Basic/Link/NewTabHint';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';

const useFooterSocialLinks = () => {
    const { t } = useTranslation();

    return [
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
};

export const FooterSocialLinks: FC = () => {
    const socialLinks = useFooterSocialLinks();
    const getNewTabAriaLabel = useGetNewTabAriaLabel();

    return (
        <div className="flex gap-4 lg:ml-auto" data-tid={TIDs.footer_social_links}>
            {socialLinks.map(({ name, ariaLabel, href, Icon }) => (
                <Tooltip key={name} label={name}>
                    <a
                        aria-label={getNewTabAriaLabel(ariaLabel, '_blank')}
                        className="flex rounded-detail text-footer-foreground-less hover:text-footer-foreground"
                        href={href}
                        rel="noopener"
                        target="_blank"
                    >
                        <Icon className="size-6" />
                    </a>
                </Tooltip>
            ))}
        </div>
    );
};

// the links stay for crawlers, the icons wait for the footer as a skeleton
export const FooterSocialLinksPlaceholder: FC = () => {
    const socialLinks = useFooterSocialLinks();

    return (
        <div className="lg:ml-auto" data-tid={TIDs.footer_social_links}>
            <span className="sr-only">
                {socialLinks.map(({ name, href }) => (
                    <a key={name} href={href} rel="noreferrer" target="_blank">
                        {name}
                    </a>
                ))}
            </span>

            <Skeleton className="h-6 w-26" />
        </div>
    );
};
