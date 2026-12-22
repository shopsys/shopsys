import { BlueskyIcon } from 'components/Basic/Icon/BlueskyIcon';
import { FacebookIcon } from 'components/Basic/Icon/FacebookIcon';
import { GlobeIcon } from 'components/Basic/Icon/GlobeIcon';
import { InstagramIcon } from 'components/Basic/Icon/InstagramIcon';
import { LinkedInIcon } from 'components/Basic/Icon/LinkedInIcon';
import { PinterestIcon } from 'components/Basic/Icon/PinterestIcon';
import { TelegramIcon } from 'components/Basic/Icon/TelegramIcon';
import { ThreadsIcon } from 'components/Basic/Icon/ThreadsIcon';
import { TiktokIcon } from 'components/Basic/Icon/TiktokIcon';
import { WhatsAppIcon } from 'components/Basic/Icon/WhatsAppIcon';
import { XIcon } from 'components/Basic/Icon/XIcon';
import { YoutubeIcon } from 'components/Basic/Icon/YoutubeIcon';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { TIDs } from 'cypress/tids';
import { TypeSocialNetworkLink, TypeSocialNetworkTypeEnum } from 'graphql/types';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useSocialNetworkLinks } from './footerUtils';

const SOCIAL_NETWORK_ICONS: Record<TypeSocialNetworkTypeEnum, SvgFC> = {
    [TypeSocialNetworkTypeEnum.Bluesky]: BlueskyIcon,
    [TypeSocialNetworkTypeEnum.Custom]: GlobeIcon,
    [TypeSocialNetworkTypeEnum.Facebook]: FacebookIcon,
    [TypeSocialNetworkTypeEnum.Instagram]: InstagramIcon,
    [TypeSocialNetworkTypeEnum.Linkedin]: LinkedInIcon,
    [TypeSocialNetworkTypeEnum.Pinterest]: PinterestIcon,
    [TypeSocialNetworkTypeEnum.Telegram]: TelegramIcon,
    [TypeSocialNetworkTypeEnum.Threads]: ThreadsIcon,
    [TypeSocialNetworkTypeEnum.Tiktok]: TiktokIcon,
    [TypeSocialNetworkTypeEnum.Whatsapp]: WhatsAppIcon,
    [TypeSocialNetworkTypeEnum.X]: XIcon,
    [TypeSocialNetworkTypeEnum.Youtube]: YoutubeIcon,
};

export const FooterSocialLinks: FC = () => {
    const { t } = useTranslation();
    const socialNetworkLinks = useSocialNetworkLinks();

    if (!socialNetworkLinks.length) {
        return null;
    }

    const renderSocialNetworkLink = ({ type, name, url }: TypeSocialNetworkLink) => {
        const Icon = SOCIAL_NETWORK_ICONS[type];

        return (
            <Tooltip key={`${name}-${url}`} label={name}>
                <a
                    aria-label={t('Go to {{ socialNetwork }}', { ns: 'accessibility', socialNetwork: name })}
                    className="text-footer-foreground-less hover:text-footer-foreground flex size-10 items-center justify-center"
                    href={url}
                    rel="noopener"
                    tabIndex={0}
                    target="_blank"
                >
                    <Icon className="size-6" />
                </a>
            </Tooltip>
        );
    };

    // each 24px icon sits in a 40px link to be easy to tap, the negative margin keeps the icons aligned with the footer
    return (
        <div
            className="-m-2 flex flex-wrap justify-center lg:ml-auto lg:justify-end"
            data-tid={TIDs.footer_social_links}
        >
            {socialNetworkLinks.map(renderSocialNetworkLink)}
        </div>
    );
};
