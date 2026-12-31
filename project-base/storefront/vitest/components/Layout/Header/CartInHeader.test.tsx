import { render, screen, within } from '@testing-library/react';
import { CartInHeader } from 'components/Layout/Header/Cart/CartInHeader';
import { describe, expect, test, vi } from 'vitest';

vi.mock('components/Layout/Header/Cart/CartInHeaderList', () => ({ CartInHeaderList: () => null }));
vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com' }),
}));
vi.mock('utils/cart/useCurrentCart', () => ({
    useCurrentCart: () => ({
        cart: { items: [{}, {}], totalItemsPrice: { priceWithVat: '30' } },
        isCartFetchingOrUnavailable: false,
    }),
}));
vi.mock('utils/formatting/useFormatPrice', () => ({ useFormatPrice: () => (price: string) => `€${price}` }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options: Record<string, string | number> = {}) =>
            Object.entries(options).reduce((text, [name, value]) => text.replace(`{{ ${name} }}`, String(value)), key),
    }),
}));
vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));

describe('CartInHeader', () => {
    test('starts its accessible name with the visible count and price', () => {
        render(<CartInHeader />);

        const [cart] = screen.getAllByRole('button', { name: /^2, €30\. Items in the cart and their price/ });

        // without the space the two texts would be read and compared as "2€30"
        expect(within(cart).getByRole('link', { hidden: true }).textContent).toBe('2 €30');
    });
});
