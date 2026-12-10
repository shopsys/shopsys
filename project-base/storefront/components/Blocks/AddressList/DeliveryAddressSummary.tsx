import { StatusBadge } from 'components/Basic/StatusBadge/StatusBadge';
import { Fragment } from 'react';
import { DeliveryAddressType } from 'types/customer';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

type DeliveryAddressSummaryProps = {
    address: DeliveryAddressType;
    isDefault?: boolean;
    className?: string;
};

/**
 * The whole address as text: the name, then the company and the place on one line and the phone.
 * The lines share the size and colour of the form text and only the name is semibold, like the name of a pickup place.
 * It is built from spans, so it can be the content of the button that selects the address.
 */
export const DeliveryAddressSummary: FC<DeliveryAddressSummaryProps> = ({ address, isDefault = false, className }) => {
    const { t } = useTranslation();
    const place = [address.postcode, address.city].filter(Boolean).join(' ');
    // each part keeps its comma, so a wrapped line never starts with one
    const addressParts = [address.companyName, address.street, place, address.country.name]
        .filter(Boolean)
        .map((addressPart, index, allParts) => (index < allParts.length - 1 ? `${addressPart},` : addressPart));

    return (
        <span className={twMergeCustom('flex min-w-0 flex-col', className)}>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
                {address.firstName} {address.lastName}
                {isDefault && <StatusBadge variant="info">{t('Default')}</StatusBadge>}
            </span>

            <span>
                {addressParts.map((addressPart, index) => (
                    <Fragment key={addressPart}>
                        {index > 0 && ' '}
                        <AddressPart text={addressPart} />
                    </Fragment>
                ))}
            </span>

            {!!address.telephone && <span>{address.telephone}</span>}
        </span>
    );
};

type AddressPartProps = {
    text: string;
};

/**
 * The line wraps around a part of the address as a whole, so a country (Czech republic) or a place (12323 Frýdek-Místek)
 * moves to the next line instead of splitting. A part longer than the line wraps inside only at a space,
 * never at the hyphen of a city; a single word longer than the line still wraps, so nothing overflows.
 */
const AddressPart: FC<AddressPartProps> = ({ text }) => (
    <span className="inline-block">
        {text.split(' ').map((word, index) => (
            <Fragment key={index}>
                {index > 0 && ' '}
                <span className="inline-block">{word}</span>
            </Fragment>
        ))}
    </span>
);
