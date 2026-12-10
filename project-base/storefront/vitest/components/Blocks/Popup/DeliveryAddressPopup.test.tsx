import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DeliveryAddressPopup } from 'components/Blocks/Popup/DeliveryAddressPopup';
import { TypeCreateDeliveryAddressMutation } from 'graphql/requests/customer/mutations/CreateDeliveryAddressMutation.generated';
import type React from 'react';
import { useForm } from 'react-hook-form';
import { DeliveryAddressType } from 'types/customer';
import { DeliveryAddressFormType } from 'types/form';
import { beforeEach, describe, expect, test, vi } from 'vitest';

type ApiDeliveryAddress = TypeCreateDeliveryAddressMutation['CreateDeliveryAddress'][number];

const { createDeliveryAddress, currentCustomer, closePortalContent, clearStoredFocus, handleCreateError } = vi.hoisted(
    () => ({
        createDeliveryAddress: vi.fn(),
        currentCustomer: { deliveryAddresses: [] as Pick<DeliveryAddressType, 'uuid'>[] },
        closePortalContent: vi.fn(),
        clearStoredFocus: vi.fn(),
        handleCreateError: vi.fn(),
    }),
);

vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

vi.mock('graphql/requests/customer/mutations/CreateDeliveryAddressMutation.generated', () => ({
    useCreateDeliveryAddressMutation: () => [{}, createDeliveryAddress],
}));

vi.mock('graphql/requests/customer/mutations/EditDeliveryAddressMutation.generated', () => ({
    useEditDeliveryAddressMutation: () => [{}, vi.fn()],
}));

vi.mock('connectors/customer/CurrentCustomer', async (importOriginal) => ({
    ...(await importOriginal<typeof import('connectors/customer/CurrentCustomer')>()),
    useCurrentCustomerData: () => currentCustomer,
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (store: Record<string, unknown>) => unknown) =>
        selector({ closePortalContent, clearStoredFocus }),
}));

vi.mock('utils/errors/useErrorHandler', () => ({ useErrorHandler: () => handleCreateError }));

vi.mock('utils/toasts/showSuccessMessage', () => ({ showSuccessMessage: vi.fn() }));

// the validation of the address is not the subject here, so the form submits what it holds
vi.mock('components/Pages/Customer/EditProfile/deliveryAddressFormMeta', async (importOriginal) => ({
    ...(await importOriginal<typeof import('components/Pages/Customer/EditProfile/deliveryAddressFormMeta')>()),
    useDeliveryAddressForm: (defaultValues: DeliveryAddressFormType) => [useForm({ defaultValues })],
}));

vi.mock('components/Layout/Popup/Popup', () => ({
    Popup: ({ children, title }: { children: React.ReactNode; title: string }) => (
        <div aria-label={title} role="dialog">
            {children}
        </div>
    ),
}));

vi.mock('components/Forms/PhonePrefixSelect/PhoneNumberInputControlled', () => ({
    PhoneNumberInputControlled: () => null,
}));

vi.mock('components/Forms/Select/CountrySelectControlled', () => ({
    CountrySelectControlled: () => null,
}));

const createApiDeliveryAddress = (uuid: string, street: string): ApiDeliveryAddress => ({
    __typename: 'DeliveryAddress',
    uuid,
    companyName: null,
    street,
    city: 'Brno',
    postcode: '60200',
    telephone: '+420123456789',
    firstName: 'Jane',
    lastName: 'Doe',
    telephoneData: { prefix: '+420', countryCode: 'CZ', number: '123456789' },
    country: { __typename: 'Country', name: 'Czech Republic', code: 'CZ' },
});

const homeAddress = createApiDeliveryAddress('home-address', 'Home street 2');
const officeAddress = createApiDeliveryAddress('office-address', 'Office street 5');
const createdAddress = createApiDeliveryAddress('created-address', 'New street 9');

const respondWithDeliveryAddresses = (deliveryAddresses: ApiDeliveryAddress[]) =>
    createDeliveryAddress.mockResolvedValue({ data: { CreateDeliveryAddress: deliveryAddresses } });

const saveNewDeliveryAddress = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Save. Save delivery address' }));

describe('DeliveryAddressPopup creating an address', () => {
    beforeEach(() => {
        currentCustomer.deliveryAddresses = [{ uuid: homeAddress.uuid }, { uuid: officeAddress.uuid }];
    });

    test('hands over the address that was not among the saved ones before and closes the popup', async () => {
        const selectCreatedAddress = vi.fn();
        // the API returns all addresses of the customer, the created one does not have to be the last
        respondWithDeliveryAddresses([homeAddress, createdAddress, officeAddress]);

        render(<DeliveryAddressPopup onCreate={selectCreatedAddress} />);
        saveNewDeliveryAddress();

        await waitFor(() => expect(selectCreatedAddress).toHaveBeenCalledTimes(1));

        expect(selectCreatedAddress).toHaveBeenCalledWith(
            expect.objectContaining({
                uuid: 'created-address',
                street: 'New street 9',
                companyName: '',
                telephoneNumber: '123456789',
            }),
        );
        expect(createDeliveryAddress).toHaveBeenCalledWith({ input: expect.objectContaining({ uuid: null }) });
        expect(clearStoredFocus).toHaveBeenCalled();
        expect(closePortalContent).toHaveBeenCalled();
    });

    test('hands over the first address of a customer who had none saved', async () => {
        const selectCreatedAddress = vi.fn();
        currentCustomer.deliveryAddresses = [];
        respondWithDeliveryAddresses([createdAddress]);

        render(<DeliveryAddressPopup onCreate={selectCreatedAddress} />);
        saveNewDeliveryAddress();

        await waitFor(() => expect(selectCreatedAddress).toHaveBeenCalledTimes(1));

        expect(selectCreatedAddress).toHaveBeenCalledWith(expect.objectContaining({ uuid: 'created-address' }));
    });

    test('keeps the popup open with the error and selects nothing when the address is not created', async () => {
        const selectCreatedAddress = vi.fn();
        const creationError = new Error('Delivery address could not be created');
        createDeliveryAddress.mockResolvedValue({ error: creationError });

        render(<DeliveryAddressPopup onCreate={selectCreatedAddress} />);
        saveNewDeliveryAddress();

        await waitFor(() => expect(handleCreateError).toHaveBeenCalledWith(creationError));

        expect(selectCreatedAddress).not.toHaveBeenCalled();
        expect(closePortalContent).not.toHaveBeenCalled();
    });
});
