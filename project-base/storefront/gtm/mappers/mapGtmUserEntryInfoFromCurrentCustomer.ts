import { GtmUserEntryInfoType } from 'gtm/types/objects';
import { CurrentCustomerType } from 'types/customer';

export const mapGtmUserEntryInfoFromCurrentCustomer = ({
    uuid,
    email,
    firstName,
    lastName,
    companyName,
    companyNumber,
    companyTaxNumber,
    newsletterSubscription,
    loginInfo: { loginType, externalId },
}: CurrentCustomerType): GtmUserEntryInfoType => ({
    id: uuid,
    email,
    firstName,
    lastName,
    loginType,
    externalId,
    companyName: companyName || undefined,
    companyNumber: companyNumber || undefined,
    companyVatNumber: companyTaxNumber || undefined,
    newsletterSubscription,
});
