import { renderHook } from '@testing-library/react';
import { useContactInformationForm } from 'components/Pages/Order/ContactInformation/contactInformationFormMeta';
import { defaultContactInformationState } from 'store/slices/createContactInformationSlice';
import { expect, test, vi } from 'vitest';

vi.mock('components/providers/AuthorizationProvider', () => ({ useAuthorization: vi.fn() }));
vi.mock('utils/auth/useIsUserLoggedIn', () => ({ useIsUserLoggedIn: () => false }));
vi.mock('utils/cart/useCurrentCart', () => ({ useCurrentCart: () => ({ pickupPlace: null, transport: null }) }));
vi.mock('utils/countries/useCountriesAsSelectOptions', () => ({
    useCountriesAsSelectOptions: () => [
        { value: 'CZ', label: 'Czechia' },
        { value: 'SK', label: 'Slovakia' },
    ],
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/user/useCurrentUserContactInformation', () => ({
    useCurrentUserContactInformation: () => defaultContactInformationState.contactInformation,
}));

test('the order form starts with the first available country preselected', () => {
    const { result } = renderHook(() => useContactInformationForm());
    const [formProviderMethods] = result.current;

    expect(formProviderMethods.getValues('country')).toEqual({ value: 'CZ', label: 'Czechia' });
    expect(formProviderMethods.getValues('deliveryCountry')).toEqual({ value: 'CZ', label: 'Czechia' });
});
