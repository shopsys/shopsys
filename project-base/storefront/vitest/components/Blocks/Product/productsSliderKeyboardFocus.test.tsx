import { fireEvent, render, screen } from '@testing-library/react';
import { ProductsSlider } from 'components/Blocks/Product/ProductsSlider';
import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ isDesktop: false }));

vi.mock('utils/ui/useMediaMin', () => ({ useMediaMin: () => mocks.isDesktop }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/queryParams/useCurrentPageQuery', () => ({ useCurrentPageQuery: () => 1 }));
vi.mock('gtm/utils/pageReadyEvents/productList/useGtmSliderProductListViewEvent', () => ({
    useGtmSliderProductListViewEvent: vi.fn(),
}));
vi.mock('components/Basic/AccessibleLink/AccessibleLink', () => ({ AccessibleLink: () => null }));
vi.mock('components/Blocks/Product/ProductsList/CompactProductListItem', () => ({
    CompactProductListItem: ({
        product,
        allowKeyboardFocus,
    }: {
        product: TypeCompactProductFragment;
        allowKeyboardFocus: boolean;
    }) => (
        <li>
            <a href={product.slug} tabIndex={allowKeyboardFocus ? 0 : -1}>
                {product.fullName}
            </a>
        </li>
    ),
}));

const PRODUCTS_COUNT = 8;
const products = Array.from({ length: PRODUCTS_COUNT }, (_, index) => ({
    uuid: `product-${index + 1}`,
    slug: `/product-${index + 1}`,
    fullName: `Product ${index + 1}`,
})) as TypeCompactProductFragment[];
const allProductNames = products.map((product) => product.fullName);

const renderSlider = (isWithArrows?: boolean) =>
    render(
        <ProductsSlider
            ariaAnchorName="slider"
            cardVariant="compact"
            gtmProductListName={GtmProductListNameType.homepage_recommended_products}
            isWithArrows={isWithArrows}
            products={products}
        />,
    );

const getKeyboardFocusableProductNames = () =>
    screen
        .getAllByRole('link')
        .filter((link) => link.tabIndex === 0)
        .map((link) => link.textContent);

describe('ProductsSlider keyboard focus', () => {
    beforeEach(() => {
        mocks.isDesktop = false;
        Element.prototype.scrollIntoView = vi.fn();
    });

    test('reaches every product on mobile, where the slider buttons are hidden', () => {
        renderSlider();

        expect(getKeyboardFocusableProductNames()).toEqual(allProductNames);
    });

    test('reaches every product on desktop when the slider has no buttons', () => {
        mocks.isDesktop = true;

        renderSlider(false);

        expect(getKeyboardFocusableProductNames()).toEqual(allProductNames);
    });

    test('reaches only the visible products on desktop and the buttons move them', () => {
        mocks.isDesktop = true;

        renderSlider();

        expect(getKeyboardFocusableProductNames()).toEqual(allProductNames.slice(0, 6));

        fireEvent.click(screen.getByRole('button', { name: 'Show next products in slider' }));

        expect(getKeyboardFocusableProductNames()).toEqual(allProductNames.slice(1, 7));
    });
});
