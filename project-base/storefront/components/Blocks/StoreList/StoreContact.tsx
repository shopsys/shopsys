import { MailIcon } from 'components/Basic/Icon/MailIcon';
import { PhoneIcon } from 'components/Basic/Icon/PhoneIcon';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { removeSpaces } from 'utils/removeSpaces';
import { twMergeCustom } from 'utils/twMerge';

type StoreContactItemProps = {
    email: string | null;
    phone: string | null;
    className?: string;
    linkClassName?: string;
    iconClassName?: string;
};

export const StoreContact: FC<StoreContactItemProps> = ({ email, phone, className, linkClassName, iconClassName }) => {
    const cleanPhone = removeSpaces(phone ?? '');
    const { t } = useTranslation();
    const contactLinkClassName = twMergeCustom(
        'text-text-default inline-flex items-center gap-1 rounded-md text-sm font-semibold no-underline hover:underline',
        linkClassName,
    );
    const contactIconClassName = twMergeCustom('size-5', iconClassName);

    return (
        <div className={twMergeCustom('inline-flex flex-col gap-2', className)}>
            {phone && (
                <a
                    aria-label={t('Call to {{phone}}', { ns: 'accessibility', phone })}
                    className={contactLinkClassName}
                    href={`tel:${cleanPhone}`}
                    tabIndex={0}
                >
                    <PhoneIcon className={contactIconClassName} />
                    {phone}
                </a>
            )}

            {email && (
                <a
                    aria-label={t('Mail to {{email}}', { ns: 'accessibility', email })}
                    className={contactLinkClassName}
                    href={`mailto:${email}`}
                    tabIndex={0}
                >
                    <MailIcon className={contactIconClassName} />
                    {email}
                </a>
            )}
        </div>
    );
};
