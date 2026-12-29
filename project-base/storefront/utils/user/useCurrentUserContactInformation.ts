import { useCurrentCustomerUserQueryData } from 'components/providers/CurrentCustomerUserProvider';
import type { TypeCurrentCustomerUserQuery } from 'graphql/requests/customer/queries/CurrentCustomerUserQuery.generated';
import type { ContactInformation } from 'store/slices/createContactInformationSlice';
import { usePersistStore } from 'store/usePersistStore';
import { CustomerTypeEnum } from 'types/customer';

export const useCurrentUserContactInformation = (): ContactInformation => {
    const currentCustomerUserData = useCurrentCustomerUserQueryData();

    const contactInformationApiData = mapCurrentCustomerContactInformationApiData(
        currentCustomerUserData?.currentCustomerUser,
    );
    const contactInformationFromStore = usePersistStore((store) => store.contactInformation);

    if (!contactInformationApiData) {
        const contactInformation = {
            ...contactInformationFromStore,
        };
        assertCustomer(contactInformation);

        return contactInformation;
    }

    return mergeContactInformation(contactInformationApiData, contactInformationFromStore);
};

const mergeContactInformation = (
    contactInformationFromApi: Partial<ContactInformation>,
    contactInformationFromStore: ContactInformation,
): ContactInformation => {
    const filteredContactInformationFromApi: Partial<ContactInformation> = {
        ...contactInformationFromApi,
    };

    for (const key in filteredContactInformationFromApi) {
        const filteredProperty = filteredContactInformationFromApi[key as keyof ContactInformation];

        const isUndefined = filteredProperty === undefined;
        const isEmptyString = typeof filteredProperty === 'string' && filteredProperty.length === 0;
        const keepCompanyTaxNumberFromApi = key === 'companyTaxNumber' && isEmptyString;

        if (keepCompanyTaxNumberFromApi) {
            continue;
        }

        const isCountryField = key === 'country' || key === 'deliveryCountry';
        if (isCountryField && !isUndefined && !isEmptyString) {
            continue;
        }

        const isEmailField = key === 'email';
        if (isEmailField && !isUndefined && !isEmptyString) {
            continue;
        }

        const isFilledFromStorefront = !!contactInformationFromStore[key as keyof ContactInformation];

        if (((isUndefined || isEmptyString) && key in contactInformationFromApi) || isFilledFromStorefront) {
            delete filteredContactInformationFromApi[key as keyof ContactInformation];
        }
    }

    if (contactInformationFromStore.deliveryAddressUuid === 'new-delivery-address') {
        filteredContactInformationFromApi.deliveryAddressUuid = contactInformationFromStore.deliveryAddressUuid;
    }

    const contactInformation = {
        ...contactInformationFromStore,
        ...filteredContactInformationFromApi,
    };

    assertCustomer(contactInformation);

    return contactInformation;
};

const assertCustomer = (contactInformation: ContactInformation) => {
    contactInformation.customer = contactInformation.customer ?? CustomerTypeEnum.CommonCustomer;
};

const mapCurrentCustomerContactInformationApiData = (
    apiCurrentCustomerUserData: TypeCurrentCustomerUserQuery['currentCustomerUser'] | undefined,
): Partial<ContactInformation> | null => {
    if (!apiCurrentCustomerUserData) {
        return null;
    }

    return {
        ...apiCurrentCustomerUserData,
        email: apiCurrentCustomerUserData.email,
        firstName: apiCurrentCustomerUserData.firstName ?? '',
        lastName: apiCurrentCustomerUserData.lastName ?? '',
        street: apiCurrentCustomerUserData.street ?? '',
        city: apiCurrentCustomerUserData.city ?? '',
        postcode: apiCurrentCustomerUserData.postcode ?? '',
        companyName:
            apiCurrentCustomerUserData.__typename === 'CurrentCompanyCustomerUser' &&
            apiCurrentCustomerUserData.companyName
                ? apiCurrentCustomerUserData.companyName
                : '',
        companyNumber:
            apiCurrentCustomerUserData.__typename === 'CurrentCompanyCustomerUser' &&
            apiCurrentCustomerUserData.companyNumber
                ? apiCurrentCustomerUserData.companyNumber
                : '',
        companyTaxNumber:
            apiCurrentCustomerUserData.__typename === 'CurrentCompanyCustomerUser' &&
            apiCurrentCustomerUserData.companyTaxNumber
                ? apiCurrentCustomerUserData.companyTaxNumber
                : '',
        telephonePrefix: apiCurrentCustomerUserData.telephoneData?.prefix ?? '',
        telephonePrefixCountryCode: apiCurrentCustomerUserData.telephoneData?.countryCode ?? '',
        telephone: apiCurrentCustomerUserData.telephoneData?.number ?? '',
        country: {
            value: apiCurrentCustomerUserData.country?.code ?? '',
            label: apiCurrentCustomerUserData.country?.name ?? '',
        },
        deliveryAddressUuid: apiCurrentCustomerUserData.defaultDeliveryAddress?.uuid ?? '',
        customer:
            apiCurrentCustomerUserData.__typename === 'CurrentCompanyCustomerUser'
                ? CustomerTypeEnum.CompanyCustomer
                : CustomerTypeEnum.CommonCustomer,
        newsletterSubscription: apiCurrentCustomerUserData.newsletterSubscription,
        note: '',
    };
};
