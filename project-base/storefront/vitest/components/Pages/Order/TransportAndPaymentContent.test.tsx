import { render, screen } from '@testing-library/react';
import { TransportAndPaymentContent } from 'components/Pages/Order/TransportAndPayment/TransportAndPaymentContent';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ useSelectablePayments: vi.fn() }));

vi.mock('components/Layout/OrderLayout', () => ({ OrderLayout: ({ children }: any) => children }));
vi.mock('components/Blocks/OrderContentWrapper/OrderContentWrapper', () => ({
    OrderContentWrapper: ({ children }: any) => children,
}));
vi.mock('components/Pages/Order/TransportAndPayment/transportAndPaymentUtils', () => ({
    useLoadTransportAndPaymentFromLastOrder: () => [false, null],
    useTransportAndPaymentPageNavigation: () => ({
        goToPreviousStepFromTransportAndPaymentPage: vi.fn(),
        goToNextStepFromTransportAndPaymentPage: vi.fn(),
    }),
}));
vi.mock('components/Pages/Order/TransportAndPayment/TransportAndPaymentSelect/TransportAndPaymentSelect', () => ({
    TransportAndPaymentSelect: () => null,
}));
vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({ useSettingsQuery: () => [{}] }));
vi.mock('graphql/requests/transports/queries/TransportsQuery.generated', () => ({
    useTransportsQuery: () => [{ fetching: false }],
}));
vi.mock('store/usePersistStore', () => ({ usePersistStore: () => null }));
vi.mock('utils/cart/useChangePaymentInCart', () => ({
    useChangePaymentInCart: () => ({ isChangingPaymentInCart: false }),
}));
vi.mock('utils/cart/useChangeTransportInCart', () => ({
    useChangeTransportInCart: () => ({ isChangingTransportInCart: false }),
}));
vi.mock('utils/cart/useCurrentCart', () => ({
    useCurrentCart: () => ({ cart: null, transport: { uuid: 'transport' }, pickupPlace: null, payment: null }),
}));
vi.mock('utils/cart/useSelectablePayments', () => ({ useSelectablePayments: mocks.useSelectablePayments }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

const getNextStepButton = () => screen.getByRole('button', { name: 'Continue with order to {{ step }}' });

describe('TransportAndPaymentContent', () => {
    beforeEach(() => {
        mocks.useSelectablePayments.mockReturnValue({ hasNoAvailablePayment: false });
    });

    test('keeps the next step enabled with an incomplete selection', () => {
        render(<TransportAndPaymentContent />);

        expect(getNextStepButton()).toBeEnabled();
    });

    test('disables the next step when no payment is available', () => {
        mocks.useSelectablePayments.mockReturnValue({ hasNoAvailablePayment: true });

        render(<TransportAndPaymentContent />);

        expect(getNextStepButton()).toBeDisabled();
    });
});
