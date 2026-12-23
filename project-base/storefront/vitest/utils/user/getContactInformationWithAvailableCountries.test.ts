import { defaultContactInformationState } from 'store/slices/createContactInformationSlice';
import { getContactInformationWithAvailableCountries } from 'utils/user/getContactInformationWithAvailableCountries';
import { describe, expect, test } from 'vitest';

const czechia = { value: 'CZ', label: 'Czechia' };
const slovakia = { value: 'SK', label: 'Slovakia' };
const unavailableCountry = { value: 'DE', label: 'Germany' };

const { contactInformation } = defaultContactInformationState;

describe('getContactInformationWithAvailableCountries', () => {
    test('keeps an available country and replaces an unavailable one with the first available', () => {
        const result = getContactInformationWithAvailableCountries(
            { ...contactInformation, city: 'Ostrava', country: slovakia, deliveryCountry: unavailableCountry },
            [czechia, slovakia],
        );

        expect(result).toMatchObject({ city: 'Ostrava', country: slovakia, deliveryCountry: czechia });
    });

    test('preselects the first available country in an empty form', () => {
        const result = getContactInformationWithAvailableCountries(contactInformation, [czechia, slovakia]);

        expect(result).toMatchObject({ country: czechia, deliveryCountry: czechia });
    });

    test('keeps the countries until the available ones are loaded', () => {
        const result = getContactInformationWithAvailableCountries({ ...contactInformation, country: slovakia }, []);

        expect(result.country).toEqual(slovakia);
    });
});
