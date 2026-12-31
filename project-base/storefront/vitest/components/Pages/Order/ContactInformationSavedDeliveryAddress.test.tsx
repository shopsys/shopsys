import { act, fireEvent, screen, within } from '@testing-library/react';
import { ContactInformationSavedDeliveryAddress } from 'components/Pages/Order/ContactInformation/FormBlocks/ContactInformationSavedDeliveryAddress';
import type React from 'react';
import { ReactElement, useState } from 'react';
import { DeliveryAddressType } from 'types/customer';
import { describe, expect, test, vi } from 'vitest';
import { renderWithTooltipProvider as render } from 'vitest/helpers/renderWithTooltipProvider';

const { updatePortalContent } = vi.hoisted(() => ({ updatePortalContent: vi.fn() }));

vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canManagePersonalData: true }),
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (store: { updatePortalContent: typeof updatePortalContent }) => unknown) =>
        selector({ updatePortalContent }),
}));

vi.mock('graphql/requests/customer/mutations/SetDefaultDeliveryAddressMutation.generated', () => ({
    useSetDefaultDeliveryAddressMutation: () => [{}, vi.fn()],
}));

vi.mock('framer-motion', () => ({
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('components/Basic/Animations/AnimateCollapseDiv', () => ({
    AnimateCollapseDiv: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const homeAddress: DeliveryAddressType = {
    uuid: 'home-address',
    firstName: 'Jane',
    lastName: 'Doe',
    companyName: '',
    street: 'Home street 2',
    city: 'Brno',
    postcode: '60200',
    country: { __typename: 'Country', code: 'CZ', name: 'Czech Republic' },
    telephone: '+420123456789',
    telephonePrefix: '+420',
    telephonePrefixCountryCode: 'CZ',
    telephoneNumber: '123456789',
};

const officeAddress: DeliveryAddressType = {
    ...homeAddress,
    uuid: 'office-address',
    firstName: 'John',
    companyName: 'Shopsys',
    street: 'Office street 5',
};

const createdAddress: DeliveryAddressType = {
    ...homeAddress,
    uuid: 'created-address',
    firstName: 'Anna',
    street: 'New street 9',
};

const renderSavedDeliveryAddress = () => {
    const selectDeliveryAddress = vi.fn();

    const OrderDeliveryAddress = () => {
        const [selectedDeliveryAddress, setSelectedDeliveryAddress] = useState(homeAddress);

        const handleSelectDeliveryAddress = (deliveryAddress: DeliveryAddressType) => {
            selectDeliveryAddress(deliveryAddress);
            setSelectedDeliveryAddress(deliveryAddress);
        };

        return (
            <ContactInformationSavedDeliveryAddress
                defaultDeliveryAddress={homeAddress}
                deliveryAddresses={[homeAddress, officeAddress]}
                selectedDeliveryAddress={selectedDeliveryAddress}
                onSelectDeliveryAddress={handleSelectDeliveryAddress}
            />
        );
    };

    render(<OrderDeliveryAddress />);

    return { selectDeliveryAddress };
};

const getChangeButton = () => screen.getByRole('button', { name: 'Change delivery address' });

const getAddressChoice = (name: string) => {
    const addressItem = screen.getByText(name).closest('li') as HTMLElement;

    return within(addressItem).getByRole('button', { name: new RegExp(name) });
};

const openAddressList = () => fireEvent.click(getChangeButton());

describe('ContactInformationSavedDeliveryAddress', () => {
    test('shows only the selected address with a Change button that describes it', () => {
        renderSavedDeliveryAddress();

        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        expect(screen.queryByText('John Doe')).not.toBeInTheDocument();
        expect(getChangeButton()).toHaveAccessibleDescription(/Jane Doe.*Home street 2, 60200 Brno, Czech Republic/);
    });

    test('opens the saved addresses in place of the summary with the focus on the selected address', () => {
        renderSavedDeliveryAddress();

        openAddressList();

        const selectedAddressChoice = getAddressChoice('Jane Doe');

        expect(screen.queryByRole('button', { name: 'Change delivery address' })).not.toBeInTheDocument();
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
        expect(selectedAddressChoice).toHaveAttribute('aria-pressed', 'true');
        expect(getAddressChoice('John Doe')).toHaveAttribute('aria-pressed', 'false');
        expect(selectedAddressChoice).toHaveFocus();
    });

    test('selects the chosen address, closes the list and returns the focus to the Change button', () => {
        const { selectDeliveryAddress } = renderSavedDeliveryAddress();

        openAddressList();
        fireEvent.click(getAddressChoice('John Doe'));

        const changeButton = getChangeButton();

        expect(selectDeliveryAddress).toHaveBeenCalledWith(officeAddress);
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        expect(changeButton).toHaveAccessibleDescription(
            /John Doe.*Shopsys, Office street 5, 60200 Brno, Czech Republic/,
        );
        expect(changeButton).toHaveFocus();
    });

    test('keeps the selected address and returns the focus to the Change button after Cancel', () => {
        const { selectDeliveryAddress } = renderSavedDeliveryAddress();

        openAddressList();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(selectDeliveryAddress).not.toHaveBeenCalled();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        expect(screen.getByText('Jane Doe')).toBeInTheDocument();
        expect(getChangeButton()).toHaveFocus();
    });

    test('selects an address added from the list and returns the focus to the Change button', () => {
        const { selectDeliveryAddress } = renderSavedDeliveryAddress();

        openAddressList();
        fireEvent.click(screen.getByRole('button', { name: 'Add address' }));

        const deliveryAddressPopup = updatePortalContent.mock.lastCall?.[0] as ReactElement<{
            onCreate: (createdDeliveryAddress: DeliveryAddressType) => void;
        }>;

        act(() => deliveryAddressPopup.props.onCreate(createdAddress));

        expect(selectDeliveryAddress).toHaveBeenCalledWith(createdAddress);
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        expect(screen.getByText('Anna Doe')).toBeInTheDocument();
        expect(getChangeButton()).toHaveFocus();
    });
});
