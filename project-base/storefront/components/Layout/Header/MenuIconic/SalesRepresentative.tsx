import { MailIcon } from 'components/Basic/Icon/MailIcon';
import { PhoneIcon } from 'components/Basic/Icon/PhoneIcon';
import { Image } from 'components/Basic/Image/Image';
import { getLinkClassName } from 'components/Basic/Link/linkUtils';
import { useCurrentCustomerData } from 'connectors/customer/CurrentCustomer';
import { TypeSalesRepresentativeFragment } from 'graphql/requests/customer/fragments/SalesRepresentativeFragment.generated';
import { twJoin } from 'tailwind-merge';
import { formatPhoneNumber } from 'utils/formaters/formatPhoneNumber';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getImageAlt } from 'utils/imageAltText';

type SalesRepresentativeProps = {
    onContactClick?: () => void;
};

export const SalesRepresentative: FC<SalesRepresentativeProps> = ({ onContactClick }) => {
    const { t } = useTranslation();
    const currentCustomerData = useCurrentCustomerData();
    const salesRepresentative = currentCustomerData?.salesRepresentative;
    if (!salesRepresentative) {
        return null;
    }

    const { telephone, email } = salesRepresentative;
    const fullName = getFullName(salesRepresentative.firstName, salesRepresentative.lastName);

    if (!getShowSalesRepresentative(salesRepresentative)) {
        return null;
    }

    return (
        <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
                {salesRepresentative.image && (
                    <Image
                        alt={getImageAlt(salesRepresentative.image.name, fullName || t('Your sales representative'))}
                        className="size-12 rounded-full object-cover"
                        height={48}
                        src={salesRepresentative.image.url}
                        width={48}
                    />
                )}
                <div className="flex flex-col">
                    {fullName && <span className="h5">{fullName}</span>}
                    <span className="text-text-less text-sm">{t('Your sales representative')}</span>
                </div>
            </div>

            {telephone && (
                <div className="mt-2 flex items-center gap-2">
                    <PhoneIcon className="size-6" />
                    <a
                        aria-label={t('Call sales representative', { ns: 'accessibility' })}
                        className={twJoin(getLinkClassName({ variant: 'navigation' }), 'text-sm font-semibold')}
                        href={`tel:${telephone}`}
                        tabIndex={0}
                        onClick={onContactClick}
                    >
                        {formatPhoneNumber(telephone)}
                    </a>
                </div>
            )}

            {email && (
                <div className="flex items-center gap-2">
                    <MailIcon className="size-6" />
                    <a
                        aria-label={t('Send email to sales representative', { ns: 'accessibility' })}
                        className={twJoin(
                            getLinkClassName({ variant: 'navigation' }),
                            'thin-scrollbar max-w-64 overflow-x-auto text-sm font-semibold whitespace-nowrap',
                        )}
                        href={`mailto:${email}`}
                        tabIndex={0}
                        onClick={onContactClick}
                    >
                        {email}
                    </a>
                </div>
            )}
        </div>
    );
};

const getFullName = (firstName?: string | null, lastName?: string | null): string | null | undefined => {
    if (!firstName || !lastName) {
        return firstName ?? lastName;
    }
    return `${firstName} ${lastName}`;
};

const getShowSalesRepresentative = (
    salesRepresentative: TypeSalesRepresentativeFragment | null | undefined,
): boolean => {
    return (
        !!salesRepresentative &&
        !!(
            salesRepresentative.firstName ||
            salesRepresentative.lastName ||
            salesRepresentative.email ||
            salesRepresentative.telephone
        )
    );
};
