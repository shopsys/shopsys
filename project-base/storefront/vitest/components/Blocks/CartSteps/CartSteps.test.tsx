import { render, screen } from '@testing-library/react';
import { CartSteps } from 'components/Blocks/CartSteps/CartSteps';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ useSelectablePayments: vi.fn() }));

vi.mock('utils/cart/useCartStepNavigation', () => ({
    useCartStepNavigation: () => ({ handleStepClick: () => vi.fn(), isSecondStepFilled: false }),
}));
vi.mock('utils/cart/useSelectablePayments', () => ({ useSelectablePayments: mocks.useSelectablePayments }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string, params?: { step?: number }) => key.replace('{{ step }}', `${params?.step}`) }),
}));
vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));

const getContactInformationStep = () => screen.getByRole('button', { name: 'Go to 3 step' });

describe('CartSteps in the transport and payment step', () => {
    beforeEach(() => {
        mocks.useSelectablePayments.mockReturnValue({ hasNoAvailablePayment: false });
    });

    test('contact information stays enabled with an incomplete selection', () => {
        render(<CartSteps activeStep={2} domainUrl="https://example.com" />);

        expect(getContactInformationStep()).toBeEnabled();
    });

    test('contact information is disabled when no payment is available', () => {
        mocks.useSelectablePayments.mockReturnValue({ hasNoAvailablePayment: true });

        render(<CartSteps activeStep={2} domainUrl="https://example.com" />);

        expect(getContactInformationStep()).toBeDisabled();
    });
});
