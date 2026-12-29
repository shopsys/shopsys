import type { ContactInformation } from 'store/slices/createContactInformationSlice';
import type { SelectOptionType } from 'types/selectOptions';

/**
 * Replaces a country the shop does not deliver to (or no country at all) with the first available one, so the order
 * form always starts with a country that can be chosen. The countries stay as they are until the available ones load.
 */
export const getContactInformationWithAvailableCountries = (
    contactInformation: ContactInformation,
    availableCountries: SelectOptionType[],
): ContactInformation => {
    if (availableCountries.length === 0) {
        return contactInformation;
    }

    const getAvailableCountry = (country: SelectOptionType): SelectOptionType => {
        const isCountryAvailable = availableCountries.some(({ value }) => value === country.value);

        return isCountryAvailable ? country : availableCountries[0];
    };

    return {
        ...contactInformation,
        country: getAvailableCountry(contactInformation.country),
        deliveryCountry: getAvailableCountry(contactInformation.deliveryCountry),
    };
};
