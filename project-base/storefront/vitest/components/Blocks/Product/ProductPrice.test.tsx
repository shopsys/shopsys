import { render, screen } from '@testing-library/react';
import { ProductPrice } from 'components/Blocks/Product/ProductPrice';
import type { TypeListedProductPriceFragment } from 'graphql/requests/products/fragments/ListedProductPriceFragment.generated';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';

vi.mock('components/Basic/Flag/Flag', () => ({
    Flag: ({ children }: { children: ReactNode }) => <span data-testid="discount-flag">{children}</span>,
}));
vi.mock('utils/formatting/useFormatPrice', () => ({ useFormatPrice: () => (price: string) => `${price} Kč` }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

const discountedPrice = {
    __typename: 'ProductPrice',
    priceWithVat: '80',
    priceWithoutVat: '66',
    vatAmount: '14',
    isPriceFrom: true,
    percentageDiscount: 20,
    basicPrice: { __typename: 'Price', priceWithVat: '100' },
} as TypeListedProductPriceFragment;

describe('ProductPrice', () => {
    test('shows the price before the discount, the discount and the price after it', () => {
        render(<ProductPrice isPriceFromVisible productPrice={discountedPrice} />);

        expect(screen.getByText(/^From\s100 Kč$/)).toHaveClass('line-through');
        expect(screen.getByTestId('discount-flag')).toHaveTextContent('-20%');
        expect(screen.getByText(/^From\s80 Kč$/)).toHaveClass('text-price-discounted');
    });

    test('keeps a discounted price on one line with only the price after the discount', () => {
        render(<ProductPrice isPriceBeforeDiscountHidden isPriceFromVisible productPrice={discountedPrice} />);

        expect(screen.queryByText(/^From\s100 Kč$/)).not.toBeInTheDocument();
        expect(screen.queryByTestId('discount-flag')).not.toBeInTheDocument();
        expect(screen.getByText(/^From\s80 Kč$/)).toHaveClass('text-price-discounted');
    });

    test('keeps a price without a discount when the price before the discount is hidden', () => {
        render(
            <ProductPrice
                isPriceBeforeDiscountHidden
                productPrice={{ ...discountedPrice, isPriceFrom: false, percentageDiscount: null }}
            />,
        );

        expect(screen.getByText('100 Kč')).not.toHaveClass('line-through');
    });
});
