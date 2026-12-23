import { renderHook } from '@testing-library/react';
import { useCountriesQuery } from 'graphql/requests/countries/queries/CountriesQuery.generated';
import { defaultContactInformationState } from 'store/slices/createContactInformationSlice';
import { CustomerTypeEnum } from 'types/customer';
import { useCurrentUserContactInformation } from 'utils/user/useCurrentUserContactInformation';
import { expect, test, vi } from 'vitest';

vi.mock('graphql/requests/countries/queries/CountriesQuery.generated', () => ({ useCountriesQuery: vi.fn() }));
vi.mock('components/providers/CurrentCustomerUserProvider', () => ({ useCurrentCustomerUserQueryData: () => null }));
vi.mock('store/usePersistStore', () => ({
    usePersistStore: (selector: (store: typeof defaultContactInformationState) => unknown) =>
        selector(defaultContactInformationState),
}));

test('does not request countries, because the GTM page view reads the contact information on every page', () => {
    const { result } = renderHook(() => useCurrentUserContactInformation());

    expect(result.current.customer).toBe(CustomerTypeEnum.CommonCustomer);
    expect(useCountriesQuery).not.toHaveBeenCalled();
});
