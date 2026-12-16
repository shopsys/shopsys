import { TypeCountryFragment } from 'graphql/requests/countries/fragments/CountryFragment.generated';
import { TypeCustomerUserRoleGroupFragment } from 'graphql/requests/customer/fragments/CustomerUserRoleGroupGragment.generated';
import { TypeLoginInfoFragment } from 'graphql/requests/customer/fragments/LoginInfoFragment.generated';
import { TypeSalesRepresentativeFragment } from 'graphql/requests/customer/fragments/SalesRepresentativeFragment.generated';

export enum CustomerTypeEnum {
    CommonCustomer = 'commonCustomer',
    CompanyCustomer = 'companyCustomer',
}

export enum CustomerUserAreaEnum {
    B2C = 'B2C',
    B2B = 'B2B',
    B2E = 'B2E',
}

export type DeliveryAddressType = {
    uuid: string;
    companyName: string;
    street: string;
    city: string;
    postcode: string;
    telephonePrefix: string;
    telephonePrefixCountryCode: string;
    telephoneNumber: string;
    telephone: string;
    firstName: string;
    lastName: string;
    country: TypeCountryFragment;
};

export type CustomerUserType = {
    firstName: string;
    lastName: string;
    email: string;
    telephonePrefix: string;
    telephonePrefixCountryCode: string;
    telephoneNumber: string;
    telephone: string;
};

export type CurrentCustomerType = {
    uuid: string;
    companyCustomer: boolean;
    firstName: string;
    lastName: string;
    email: string;
    telephonePrefix: string;
    telephonePrefixCountryCode: string;
    telephoneNumber: string;
    telephone: string;
    billingAddressUuid: string;
    street: string;
    city: string;
    postcode: string;
    country: TypeCountryFragment;
    newsletterSubscription: boolean;
    companyName: string;
    companyNumber: string;
    companyTaxNumber: string;
    oldPassword: string;
    newPassword: string;
    newPasswordConfirm: string;
    defaultDeliveryAddress: DeliveryAddressType | undefined;
    deliveryAddresses: DeliveryAddressType[];
    pricingGroup: string;
    hasPasswordSet: boolean;
    loginInfo: TypeLoginInfoFragment;
    roles: string[];
    roleGroup: TypeCustomerUserRoleGroupFragment;
    salesRepresentative?: TypeSalesRepresentativeFragment | null;
};
