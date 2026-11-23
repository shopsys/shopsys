import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { ContactInformationsIcon } from 'components/Basic/Icon/ContactInformationsIcon';
import { DeliveryAddressIcon } from 'components/Basic/Icon/DeliveryAddressIcon';
import { InformationCard } from 'components/Basic/InformationCard/InformationCard';
import { getLinkClassName } from 'components/Basic/Link/linkUtils';
import { TypeComplaintDetailFragment } from 'graphql/requests/complaints/fragments/ComplaintDetailFragment.generated';
import { twJoin } from 'tailwind-merge';
import { normalizeTelephone } from 'utils/formaters/normalizeTelephone';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type ComplaintDetailCustomerInfoProps = {
    complaint: TypeComplaintDetailFragment;
};

export const ComplaintDetailCustomerInfo: FC<ComplaintDetailCustomerInfoProps> = ({ complaint }) => {
    const { t } = useTranslation();

    return (
        <div className="vl:grid-cols-3 rounded-card bg-background-more grid grid-cols-1 gap-2.5 p-5 lg:grid-cols-2">
            <InformationCard heading={t('Contact information')} icon={<ContactInformationsIcon className="size-8" />}>
                <span>
                    {complaint.deliveryFirstName} {complaint.deliveryLastName}
                </span>

                <ExtendedNextLink
                    href={`mailto:${complaint.email}`}
                    className={twJoin(
                        getLinkClassName(),
                        'overflow-x-auto whitespace-nowrap',
                        '[&::-webkit-scrollbar-thumb]:bg-background-most [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent',
                    )}
                >
                    {complaint.email}
                </ExtendedNextLink>

                {complaint.deliveryTelephone && <span>{normalizeTelephone(complaint.deliveryTelephone)}</span>}
            </InformationCard>

            <InformationCard heading={t('Delivery address')} icon={<DeliveryAddressIcon className="size-8" />}>
                <span>{complaint.deliveryCompanyName && `${complaint.deliveryCompanyName}, `}</span>

                <span>{complaint.deliveryStreet}</span>

                <span>
                    {complaint.deliveryCity}, {complaint.deliveryPostcode}
                </span>

                <span>{complaint.deliveryCountry.name}</span>
            </InformationCard>
        </div>
    );
};
