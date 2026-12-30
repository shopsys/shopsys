import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useSettingsQuery } from 'graphql/requests/settings/queries/SettingsQuery.generated';
import { getHomepageUrl } from 'utils/seo/getHomepageUrl';

export const useOrganizationMetadata = () => {
    const { url } = useDomainConfig();
    const [{ data }] = useSettingsQuery();
    const organization = data?.settings?.seo.organization;
    const address = {
        streetAddress: organization?.street || undefined,
        addressLocality: organization?.city || undefined,
        postalCode: organization?.postcode || undefined,
        addressCountry: organization?.country || undefined,
    };

    return {
        '@type': 'Organization',
        url: getHomepageUrl(url),
        name: organization?.name || undefined,
        taxID: organization?.companyTaxNumber || undefined,
        vatID: organization?.companyVatNumber || undefined,
        identifier: organization?.companyNumber
            ? { '@type': 'PropertyValue', propertyID: 'IČO', value: organization.companyNumber }
            : undefined,
        description: organization?.description || undefined,
        address: Object.values(address).some(Boolean) ? { '@type': 'PostalAddress', ...address } : undefined,
        logo: organization?.logo?.url,
        sameAs: organization?.socialNetworkUrls.length ? organization.socialNetworkUrls : undefined,
    };
};
