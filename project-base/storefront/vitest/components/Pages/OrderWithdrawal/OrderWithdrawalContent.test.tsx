import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { OrderWithdrawalContent } from 'components/Pages/OrderWithdrawal/OrderWithdrawalContent';
import { TypeOrderWithdrawalDataFragment } from 'graphql/requests/orders/fragments/OrderWithdrawalDataFragment.generated';
import { GtmWithdrawalType } from 'gtm/enums/GtmWithdrawalType';
import { useForm } from 'react-hook-form';
import { OrderWithdrawalFormType } from 'types/form';
import { CombinedError } from 'urql';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const { onGtmWithdrawalEventHandlerMock, orderWithdrawalRequestMock, routerReplaceMock } = vi.hoisted(() => ({
    onGtmWithdrawalEventHandlerMock: vi.fn(),
    orderWithdrawalRequestMock: vi.fn(),
    routerReplaceMock: vi.fn(),
}));

vi.mock('graphql/requests/orders/mutations/OrderWithdrawalRequestMutation.generated', () => ({
    useOrderWithdrawalRequestMutation: () => [{}, orderWithdrawalRequestMock],
}));

vi.mock('gtm/handlers/onGtmWithdrawalEventHandler', () => ({
    onGtmWithdrawalEventHandler: onGtmWithdrawalEventHandlerMock,
}));

vi.mock('next/router', () => ({
    useRouter: () => ({ replace: routerReplaceMock }),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com' }),
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (store: { updatePageLoadingState: () => void }) => unknown) =>
        selector({ updatePageLoadingState: vi.fn() }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: () => ['/order-withdrawal-success/order-url-hash'],
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string) => key,
    }),
}));

vi.mock('components/Forms/PhonePrefixSelect/PhoneNumberInputControlled', () => ({
    PhoneNumberInputControlled: () => null,
}));

vi.mock('components/Pages/OrderWithdrawal/orderWithdrawalFormMeta', () => ({
    useOrderWithdrawalForm: () => {
        const defaultValues: OrderWithdrawalFormType = {
            firstName: 'Jan',
            lastName: 'Novak',
            email: 'jan.novak@example.com',
            telephonePrefix: '',
            telephonePrefixCountryCode: '',
            telephone: '',
            note: '',
        };

        return [useForm<OrderWithdrawalFormType>({ defaultValues }), defaultValues];
    },
    useOrderWithdrawalFormMeta: () => ({
        formName: 'order-withdrawal-form',
        messages: { error: 'error', success: 'success' },
        fields: {
            firstName: { name: 'firstName', label: 'First name' },
            lastName: { name: 'lastName', label: 'Last name' },
            email: { name: 'email', label: 'Email' },
            telephonePrefix: { name: 'telephonePrefix', label: 'Phone prefix' },
            telephonePrefixCountryCode: { name: 'telephonePrefixCountryCode', label: 'Country code' },
            telephone: { name: 'telephone', label: 'Phone number (optional)' },
            note: { name: 'note', label: 'Note (optional)' },
        },
    }),
}));

const customerOrder = {
    __typename: 'Order',
    uuid: 'order-uuid',
    number: '2026000123',
    urlHash: 'order-url-hash',
    customerUser: { billingAddressUuid: 'billing-address-uuid' },
} as TypeOrderWithdrawalDataFragment;

const guestOrder = { ...customerOrder, customerUser: null } as TypeOrderWithdrawalDataFragment;

const submitWithdrawalForm = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Confirm withdrawal from contract' }));
};

describe('OrderWithdrawalContent', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        orderWithdrawalRequestMock.mockResolvedValue({
            data: { OrderWithdrawalRequest: true },
            error: undefined,
        });
    });

    test('pushes the withdrawal event of a signed-in customer when the request is submitted', async () => {
        render(<OrderWithdrawalContent order={customerOrder} />);

        submitWithdrawalForm();

        await waitFor(() => {
            expect(routerReplaceMock).toHaveBeenCalledWith('/order-withdrawal-success/order-url-hash');
        });
        expect(onGtmWithdrawalEventHandlerMock).toHaveBeenCalledExactlyOnceWith(
            '2026000123',
            GtmWithdrawalType.withLogin,
        );
    });

    test('pushes the withdrawal event of a guest order already when the request waiting for email confirmation is submitted', async () => {
        render(<OrderWithdrawalContent order={guestOrder} />);

        submitWithdrawalForm();

        await waitFor(() => {
            expect(screen.getByText('Confirm the withdrawal request in your email')).toBeInTheDocument();
        });
        expect(onGtmWithdrawalEventHandlerMock).toHaveBeenCalledExactlyOnceWith(
            '2026000123',
            GtmWithdrawalType.withoutLogin,
        );
        expect(routerReplaceMock).not.toHaveBeenCalled();
    });

    test('does not push the withdrawal event again when a guest withdrawal was already requested', async () => {
        orderWithdrawalRequestMock.mockResolvedValue({
            data: undefined,
            error: new CombinedError({
                graphQLErrors: [
                    {
                        message: 'Withdrawal has already been requested.',
                        extensions: { userCode: 'order-withdrawal-already-requested' },
                    },
                ],
            }),
        });

        render(<OrderWithdrawalContent order={guestOrder} />);

        submitWithdrawalForm();

        await waitFor(() => {
            expect(screen.getByText('Confirm the withdrawal request in your email')).toBeInTheDocument();
        });
        expect(onGtmWithdrawalEventHandlerMock).not.toHaveBeenCalled();
    });
});
