import { render, screen } from '@testing-library/react';
import { OrderDiscountSummary } from 'components/Blocks/OrderSummary/OrderDiscountSummary';
import { describe, expect, test, vi } from 'vitest';

vi.mock('utils/formatting/useFormatPrice', () => ({ useFormatPrice: () => (value: string) => value }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

const price = (value: string) => ({
    __typename: 'Price' as const,
    priceWithVat: value,
    priceWithoutVat: value,
    vatAmount: '0',
});

describe('OrderDiscountSummary', () => {
    test('shows the original price and the savings', () => {
        render(
            <OrderDiscountSummary
                summary={{
                    totalItemsPriceBeforeDiscount: price('100'),
                    totalDiscountPrice: price('20'),
                }}
            />,
        );
        expect(screen.getByText('100')).toBeInTheDocument();
        expect(screen.getByText('20')).toBeInTheDocument();
    });

    test.each([
        ['100', '0'],
        ['***', '20'],
        ['100', '***'],
    ])('hides the summary for %s and %s', (original, discount) => {
        const { container } = render(
            <OrderDiscountSummary
                summary={{
                    totalItemsPriceBeforeDiscount: price(original),
                    totalDiscountPrice: price(discount),
                }}
            />,
        );
        expect(container).toBeEmptyDOMElement();
    });
});
