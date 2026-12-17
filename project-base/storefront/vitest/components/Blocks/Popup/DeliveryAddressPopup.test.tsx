import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DeliveryAddressPopup } from 'components/Blocks/Popup/DeliveryAddressPopup';
import { TypeCreateDeliveryAddressMutation } from 'graphql/requests/customer/mutations/CreateDeliveryAddressMutation.generated';
import type React from 'react';
import { useForm } from 'react-hook-form';
import { DeliveryAddressFormType } from 'types/form';
import { beforeEach, describe, expect, test, vi } from 'vitest';

type ApiDeliveryAddress = TypeCreateDeliveryAddressMutation['CreateDeliveryAddress'][number];

const { createDeliveryAddress, closePortalContent, clearStoredFocus, handleCreateError } = vi.hoisted(() => ({
    createDeliveryAddress: vi.fn(),
    closePortalContent: vi.fn(),
    clearStoredFocus: vi.fn(),
    handleCreateError: vi.fn(),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

vi.mock('graphql/requests/customer/mutations/CreateDeliveryAddressMutation.generated', () => ({
    useCreateDeliveryAddressMutation: () => [{}, createDeliveryAddress],
}));

vi.mock('graphql/requests/customer/mutations/EditDeliveryAddressMutation.generated', () => ({
    useEditDeliveryAddressMutation: () => [{}, vi.fn()],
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

type CreateDeliveryAddressVariables = { input: { uuid: string } };

// the API saves the address under the UUID it receives and returns all addresses of the customer
const respondWithDeliveryAddressesAround = (
    addressesBefore: ApiDeliveryAddress[],
    addressesAfter: ApiDeliveryAddress[] = [],
) =>
    createDeliveryAddress.mockImplementation(({ input }: CreateDeliveryAddressVariables) =>
        Promise.resolve({
            data: {
                CreateDeliveryAddress: [
                    ...addressesBefore,
                    createApiDeliveryAddress(input.uuid, 'New street 9'),
                    ...addressesAfter,
                ],
            },
        }),
    );

const getSentDeliveryAddressUuid = () =>
    (createDeliveryAddress.mock.calls[0][0] as CreateDeliveryAddressVariables).input.uuid;

const saveNewDeliveryAddress = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Save. Save delivery address' }));

describe('DeliveryAddressPopup creating an address', () => {
    beforeEach(() => {
        createDeliveryAddress.mockReset();
    });

    test('hands over the address saved under the UUID it sent and closes the popup', async () => {
        const selectCreatedAddress = vi.fn();
        // the created address does not have to be the last one
        respondWithDeliveryAddressesAround([homeAddress], [officeAddress]);

        render(<DeliveryAddressPopup onCreate={selectCreatedAddress} />);
        saveNewDeliveryAddress();

        await waitFor(() => expect(selectCreatedAddress).toHaveBeenCalledTimes(1));

        expect(selectCreatedAddress).toHaveBeenCalledWith(
            expect.objectContaining({
                uuid: getSentDeliveryAddressUuid(),
                street: 'New street 9',
                companyName: '',
                telephoneNumber: '123456789',
            }),
        );
        expect(clearStoredFocus).toHaveBeenCalled();
        expect(closePortalContent).toHaveBeenCalled();
    });

    test('hands over its own address when another window added an address in the meantime', async () => {
        const selectCreatedAddress = vi.fn();
        const addressFromAnotherWindow = createApiDeliveryAddress('address-from-another-window', 'Other street 1');
        respondWithDeliveryAddressesAround([homeAddress, addressFromAnotherWindow], [officeAddress]);

        render(<DeliveryAddressPopup onCreate={selectCreatedAddress} />);
        saveNewDeliveryAddress();

        await waitFor(() => expect(selectCreatedAddress).toHaveBeenCalledTimes(1));

        expect(selectCreatedAddress).toHaveBeenCalledWith(
            expect.objectContaining({ uuid: getSentDeliveryAddressUuid(), street: 'New street 9' }),
        );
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
