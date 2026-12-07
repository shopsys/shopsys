import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { HEADER_THEME, Theme } from 'config/theme';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import logo from '/public/images/logo.svg';
import lightHeaderLogo from '/public/images/logo-light.svg';

const headerLogos = { dark: logo, light: lightHeaderLogo };

type LogoProps = {
    imageClassName?: string;
    // the styleguide previews the header in both themes; the site uses the configured one
    theme?: Theme;
};

export const Logo: FC<LogoProps> = ({ imageClassName, theme = HEADER_THEME }) => {
    const { t } = useTranslation();

    return (
        <ExtendedNextLink
            aria-label={t('Go to homepage', { ns: 'accessibility' })}
            className="group order-2 vl:order-1 flex-1 vl:flex-none rounded-detail vl:px-0"
            href="/"
            tid={TIDs.header_homepage_link}
            title={t('Homepage')}
            type="homepage"
        >
            <Image
                priority
                alt="Shopsys.com"
                className={twMergeCustom(
                    'h-auto vl:w-40 w-32 max-w-full group-focus-visible:brightness-0',
                    imageClassName,
                )}
                src={headerLogos[theme]}
            />
        </ExtendedNextLink>
    );
};
