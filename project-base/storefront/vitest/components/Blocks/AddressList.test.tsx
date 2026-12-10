import { fireEvent, screen, within } from '@testing-library/react';
import { AddressList } from 'components/Blocks/AddressList/AddressList';
import { DeliveryAddressType } from 'types/customer';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { renderWithTooltipProvider as render } from 'vitest/helpers/renderWithTooltipProvider';

const authorization = vi.hoisted(() => ({ canManagePersonalData: true }));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => authorization,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

vi.mock('graphql/requests/customer/mutations/SetDefaultDeliveryAddressMutation.generated', () => ({
    useSetDefaultDeliveryAddressMutation: () => [{}, vi.fn()],
}));

vi.mock('graphql/requests/customer/mutations/DeleteDeliveryAddressMutation.generated', () => ({
    useDeleteDeliveryAddressMutation: () => [{}, vi.fn()],
}));

const defaultAddress: DeliveryAddressType = {
    uuid: 'default-address',
    firstName: 'Jane',
    lastName: 'Doe',
    companyName: 'Shopsys',
    street: 'Delivery street 2',
    city: 'Brno',
    postcode: '60200',
    country: { __typename: 'Country', code: 'CZ', name: 'Czech Republic' },
    telephone: '+420123456789',
    telephonePrefix: '+420',
    telephonePrefixCountryCode: 'CZ',
    telephoneNumber: '123456789',
};

const otherAddress: DeliveryAddressType = {
    ...defaultAddress,
    uuid: 'other-address',
    firstName: 'John',
    companyName: '',
    street: 'Other street 5',
};

const deliveryAddresses = [defaultAddress, otherAddress];

const getAddressItem = (name: string) => screen.getByText(name).closest('li') as HTMLElement;

describe('AddressList', () => {
    beforeEach(() => {
        authorization.canManagePersonalData = true;
    });

    test('shows each address as a choice that selects the whole address', () => {
        const selectAddress = vi.fn();

        render(
            <AddressList
                defaultDeliveryAddress={defaultAddress}
                deliveryAddresses={deliveryAddresses}
                selectedAddressUuid={otherAddress.uuid}
                onSelectAddress={selectAddress}
            />,
        );

        const defaultAddressChoice = within(getAddressItem('Jane Doe')).getByRole('button', { pressed: false });
        const otherAddressChoice = within(getAddressItem('John Doe')).getByRole('button', { pressed: true });

        expect(defaultAddressChoice).toHaveTextContent('Default');
        expect(defaultAddressChoice).toHaveTextContent('Shopsys, Delivery street 2, 60200 Brno, Czech Republic');
        expect(otherAddressChoice).toHaveTextContent('Other street 5, 60200 Brno, Czech Republic');

        fireEvent.click(defaultAddressChoice);

        expect(selectAddress).toHaveBeenCalledWith(defaultAddress);
    });

    test('offers only the edit action next to a choice of a list with the edit action', () => {
        render(
            <AddressList
                withEditAction
                defaultDeliveryAddress={defaultAddress}
                deliveryAddresses={deliveryAddresses}
                selectedAddressUuid={defaultAddress.uuid}
                onSelectAddress={vi.fn()}
            />,
        );

        expect(screen.queryByRole('button', { name: /Set as default/ })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Delete this delivery address' })).not.toBeInTheDocument();

        for (const addressItem of [getAddressItem('Jane Doe'), getAddressItem('John Doe')]) {
            expect(within(addressItem).getByRole('button', { name: 'Edit this delivery address' })).toBeInTheDocument();
        }
    });

    test('leaves out the edit action of a choice in a list without it', () => {
        render(
            <AddressList
                defaultDeliveryAddress={defaultAddress}
                deliveryAddresses={deliveryAddresses}
                selectedAddressUuid={defaultAddress.uuid}
                onSelectAddress={vi.fn()}
            />,
        );

        expect(screen.queryByRole('button', { name: 'Edit this delivery address' })).not.toBeInTheDocument();
    });

    test('leaves out the edit action of a choice for a customer who cannot manage personal data', () => {
        authorization.canManagePersonalData = false;

        render(
            <AddressList
                defaultDeliveryAddress={defaultAddress}
                deliveryAddresses={deliveryAddresses}
                withEditAction
                selectedAddressUuid={defaultAddress.uuid}
                onSelectAddress={vi.fn()}
            />,
        );

        expect(screen.queryByRole('button', { name: 'Edit this delivery address' })).not.toBeInTheDocument();
    });

    test('manages the addresses without a choice and offers to set only another address as default', () => {
        render(<AddressList defaultDeliveryAddress={defaultAddress} deliveryAddresses={deliveryAddresses} />);

        const defaultAddressItem = getAddressItem('Jane Doe');
        const otherAddressItem = getAddressItem('John Doe');

        expect(screen.queryByRole('button', { pressed: true })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { pressed: false })).not.toBeInTheDocument();
        expect(within(defaultAddressItem).queryByRole('button', { name: /Set as default/ })).toBeNull();
        expect(
            within(otherAddressItem).getByRole('button', {
                name: 'Set as default: John Doe, Other street 5, Brno',
            }),
        ).toBeInTheDocument();

        for (const addressItem of [defaultAddressItem, otherAddressItem]) {
            expect(within(addressItem).getByRole('button', { name: 'Edit this delivery address' })).toBeInTheDocument();
            expect(
                within(addressItem).getByRole('button', { name: 'Delete this delivery address' }),
            ).toBeInTheDocument();
        }
    });

    test('renders nothing without saved addresses', () => {
        render(<AddressList defaultDeliveryAddress={undefined} deliveryAddresses={[]} />);

        expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });
});
