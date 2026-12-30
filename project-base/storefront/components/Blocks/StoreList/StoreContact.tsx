import { MailIcon } from 'components/Basic/Icon/MailIcon';
import { PhoneIcon } from 'components/Basic/Icon/PhoneIcon';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { removeSpaces } from 'utils/removeSpaces';
import { NavigationStore, StoreNavigationLink } from './StoreNavigationLink';

type StoreContactProps = {
    store: NavigationStore & { email: string | null; phone: string | null };
    hasNavigationButtonOnMobile?: boolean;
};

export const StoreContact: FC<StoreContactProps> = ({ store, hasNavigationButtonOnMobile = false }) => {
    const { t } = useTranslation();
    const { email, phone } = store;
    const hasContact = !!phone || !!email;
    const areRowsVisibleOnMobile = hasContact || !hasNavigationButtonOnMobile;
    // the padding makes the rows on mobile high enough for a finger
    const linkClassName =
        'text-text-default hover:text-text-default flex max-w-full items-center gap-3 rounded-md text-sm font-semibold wrap-anywhere no-underline hover:underline max-vl:py-3';
    const iconClassName = 'text-icon-accent size-5 shrink-0';

    return (
        <div className="flex flex-col gap-4">
            <div
                className={twJoin(
                    'max-vl:-my-2 vl:gap-3 flex flex-col items-start',
                    !areRowsVisibleOnMobile && 'max-vl:hidden',
                )}
            >
                {!!phone && (
                    <a
                        aria-label={t('Call to {{phone}}', { ns: 'accessibility', phone })}
                        className={linkClassName}
                        href={`tel:${removeSpaces(phone)}`}
                        tabIndex={0}
                    >
                        <PhoneIcon className={iconClassName} />
                        {phone}
                    </a>
                )}

                {!!email && (
                    <a
                        aria-label={t('Mail to {{email}}', { ns: 'accessibility', email })}
                        className={linkClassName}
                        href={`mailto:${email}`}
                        tabIndex={0}
                    >
                        <MailIcon className={iconClassName} />
                        {email}
                    </a>
                )}

                <StoreNavigationLink
                    className={twJoin(linkClassName, hasNavigationButtonOnMobile && 'max-vl:hidden')}
                    iconClassName={iconClassName}
                    store={store}
                />
            </div>

            {hasNavigationButtonOnMobile && (
                <StoreNavigationLink
                    isButton
                    className="vl:hidden h-12 w-full"
                    iconClassName="size-5 shrink-0"
                    store={store}
                />
            )}
        </div>
    );
};
