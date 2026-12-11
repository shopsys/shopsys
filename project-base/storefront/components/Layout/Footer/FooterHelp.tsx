import { PhoneIcon } from 'components/Basic/Icon/PhoneIcon';
import { getLinkClassName } from 'components/Basic/Link/linkUtils';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { removeSpaces } from 'utils/removeSpaces';
import { twMergeCustom } from 'utils/twMerge';
import { useContacts } from 'utils/useContacts';
import { FooterHelpMailIcon } from './FooterHelpMailIcon';
import {
    FOOTER_HELP_CLASS_NAMES,
    FOOTER_HELP_CONTACT_CLASS_NAME,
    FOOTER_HELP_CONTACTS_CLASS_NAME,
    FOOTER_MUTED_TEXT_CLASS_NAME,
    FOOTER_SECTION_TEXT_CLASS_NAME,
    FOOTER_SECTION_TITLE_CLASS_NAME,
} from './footerUtils';

// the phone and the e-mail are the largest links of the footer; smaller on a phone, so they fit side by side; each link
// is stretched over its whole contact, so the icon and the subtitle answer the hover and the click too, while the link
// is still read as the number or the address only
const FOOTER_HELP_LINK_CLASS_NAME = twMergeCustom(
    getLinkClassName({ variant: 'navigation' }),
    'font-action font-secondary text-footer-foreground hover:text-footer-hovered active:text-footer-hovered text-base leading-6 transition-colors after:absolute after:inset-0 hover:no-underline md:text-xl md:leading-7',
);

const FOOTER_HELP_ICON_CLASS_NAME = 'mt-0.5 size-5 shrink-0 text-footer-accent md:mt-1 md:size-5.5';

// each icon answers the hover of its contact by its meaning: the phone rings, the envelope opens
const FOOTER_HELP_PHONE_ICON_CLASS_NAME = twJoin(
    FOOTER_HELP_ICON_CLASS_NAME,
    'motion-safe:group-hover:animate-icon-shake',
);

/**
 * Where to get help, with the phone and the e-mail aligned to the columns below.
 */
export const FooterHelp: FC = () => {
    const { t } = useTranslation();
    const { phone, openingHours, email, emailSubtitle } = useContacts();

    return (
        <div className={FOOTER_HELP_CLASS_NAMES.help}>
            <div className={FOOTER_HELP_CLASS_NAMES.title}>
                <h2 className={FOOTER_SECTION_TITLE_CLASS_NAME}>{t('Need advice?')}</h2>
                <p className={FOOTER_SECTION_TEXT_CLASS_NAME}>
                    {t('We will help you choose, order or make a complaint.')}
                </p>
            </div>

            <div className={FOOTER_HELP_CONTACTS_CLASS_NAME}>
                <div className={twJoin(FOOTER_HELP_CONTACT_CLASS_NAME, FOOTER_HELP_CLASS_NAMES.phone)}>
                    <PhoneIcon aria-hidden className={FOOTER_HELP_PHONE_ICON_CLASS_NAME} />
                    <div className="flex flex-col">
                        <a
                            className={twJoin(FOOTER_HELP_LINK_CLASS_NAME, 'whitespace-nowrap')}
                            href={`tel:${removeSpaces(phone)}`}
                        >
                            {phone}
                        </a>
                        <span className={FOOTER_MUTED_TEXT_CLASS_NAME}>{openingHours}</span>
                    </div>
                </div>

                <div className={twJoin(FOOTER_HELP_CONTACT_CLASS_NAME, 'min-w-0', FOOTER_HELP_CLASS_NAMES.email)}>
                    <FooterHelpMailIcon className={FOOTER_HELP_ICON_CLASS_NAME} />
                    <div className="flex min-w-0 flex-col">
                        <a className={twJoin(FOOTER_HELP_LINK_CLASS_NAME, 'break-words')} href={`mailto:${email}`}>
                            {email}
                        </a>
                        <span className={FOOTER_MUTED_TEXT_CLASS_NAME}>{emailSubtitle}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
