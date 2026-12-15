import { PhoneIcon } from 'components/Basic/Icon/PhoneIcon';
import { getLinkClassName } from 'components/Basic/Link/linkUtils';
import { ReactNode } from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { removeSpaces } from 'utils/removeSpaces';
import { twMergeCustom } from 'utils/twMerge';
import { useContacts } from 'utils/useContacts';

const HELP_ICON_CLASS_NAME = 'mt-0.5 size-5 shrink-0 text-footer-accent md:mt-1 md:size-5.5';

/**
 * From lg a row of the grid of the article columns: the title spans all columns up to xl, then the first two, with the
 * phone over the third column and the e-mail over the last one.
 */
export const FooterHelp: FC = () => {
    const { t } = useTranslation();
    const { phone, openingHours, email, emailSubtitle } = useContacts();

    return (
        <div className="border-footer-border flex flex-col gap-y-4 pb-8 lg:col-span-full lg:grid lg:grid-cols-subgrid lg:items-center lg:gap-y-5 lg:border-b lg:pb-9">
            <div className="lg:col-span-full xl:col-span-2">
                <h2 className="text-footer-foreground text-2xl leading-8">{t('Need advice?')}</h2>
                <p className="text-footer-foreground-less mt-1 text-sm leading-5.5">
                    {t('We will help you choose, order or make a complaint.')}
                </p>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-4 md:gap-x-8 lg:contents">
                <FooterHelpContact
                    className="lg:col-span-2 xl:col-[3/-2]"
                    href={`tel:${removeSpaces(phone)}`}
                    linkClassName="whitespace-nowrap"
                    note={openingHours}
                    icon={
                        <PhoneIcon
                            aria-hidden
                            className={twJoin(HELP_ICON_CLASS_NAME, 'motion-safe:group-hover:animate-icon-shake')}
                        />
                    }
                >
                    {phone}
                </FooterHelpContact>

                <FooterHelpContact
                    className="min-w-0 lg:col-span-2 xl:col-[-2/-1]"
                    href={`mailto:${email}`}
                    icon={<FooterHelpMailIcon className={HELP_ICON_CLASS_NAME} />}
                    linkClassName="break-words"
                    note={emailSubtitle}
                >
                    {email}
                </FooterHelpContact>
            </div>
        </div>
    );
};

type FooterHelpContactProps = {
    href: string;
    icon: ReactNode;
    note: string;
    linkClassName: string;
};

// the link is stretched over the whole contact, so the icon and the note answer hover and click too, while its
// accessible name stays just the number or the address
const FooterHelpContact: FC<FooterHelpContactProps> = ({ children, className, href, icon, note, linkClassName }) => (
    <div className={twJoin('group relative flex items-start gap-2.5 md:gap-3.5', className)}>
        {icon}

        <div className="flex min-w-0 flex-col">
            <a
                href={href}
                className={twMergeCustom(
                    getLinkClassName({ variant: 'navigation' }),
                    'font-action font-secondary text-footer-foreground hover:text-footer-hovered active:text-footer-hovered text-base leading-6 transition-colors after:absolute after:inset-0 hover:no-underline md:text-xl md:leading-7',
                    linkClassName,
                )}
            >
                {children}
            </a>
            <span className="text-footer-foreground-less text-sm leading-5">{note}</span>
        </div>
    </div>
);

const ENVELOPE_OPENING_PART_CLASS_NAME = 'transform-view motion-safe:duration-250 motion-safe:ease-out';

// `MailIcon` that opens on hover of the contact: the flap unfolds up and the top edge fades away
const FooterHelpMailIcon: FC = ({ className }) => (
    <svg aria-hidden className={className} fill="none" viewBox="0 0 24 24">
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
            <path d="M3 6.8V17C3 18.1 3.9 19 5 19H19C20.1 19 21 18.1 21 17V6.8" />
            <path d="M3 6.8C3 7.4 3.3 7.9 3.8 8.3L9.8 12.4C11.2 13.3 12.9 13.3 14.3 12.4L20.3 8.4C20.7 7.9 21 7.4 21 6.8" />
            <path d="M3.588 18.4121L9.682 12.3181M14.36 12.3601L20.412 18.4121" />
            <path
                className={twJoin(
                    ENVELOPE_OPENING_PART_CLASS_NAME,
                    'group-hover:opacity-0 motion-safe:transition-opacity',
                )}
                d="M3 6.8C3 5.8 3.8 5 4.8 5H19.2C20.2 5 21 5.8 21 6.8"
            />
            <path
                d="M3 6.8L10.6 1.3C11.4 0.7 12.6 0.7 13.4 1.3L21 6.8"
                className={twJoin(
                    ENVELOPE_OPENING_PART_CLASS_NAME,
                    'origin-[12px_6.8px] scale-y-0 opacity-0 group-hover:scale-y-100 group-hover:opacity-100 motion-safe:transition-[scale,opacity]',
                )}
            />
        </g>
    </svg>
);
