import { render, screen } from '@testing-library/react';
import { ProductDetailSections } from 'components/Pages/ProductDetail/ProductDetailSections/ProductDetailSections';
import { describe, expect, test, vi } from 'vitest';
import { defaultTestDomainConfig } from 'vitest/helpers/mockPublicConfig';

vi.mock('components/Pages/ProductDetail/ProductDetailSections/ProductDetailSectionNavigation', () => ({
    ProductDetailSectionNavigation: ({ sections }: { sections: Array<{ id: string; label: string }> }) => (
        <nav>
            {sections.map((section) => (
                <button key={section.id} type="button">
                    {section.label}
                </button>
            ))}
        </nav>
    ),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => defaultTestDomainConfig,
}));

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: { settings: { productReviewsEnabled: false } } }],
}));

vi.mock('utils/ui/useHashNavigation', () => ({
    useHashNavigation: () => ({ activeSection: null, scrollToSection: vi.fn() }),
}));

const productCategories = [
    { name: 'Coffee', slug: '/coffee' },
    { name: 'Sale', slug: '/sale' },
];

const renderProductDetailSections = (description: string | null, categories: typeof productCategories = []) =>
    render(
        <ProductDetailSections
            categories={categories}
            description={description}
            files={[]}
            parameters={[]}
            productFullName="Product"
            productUuid="product-uuid"
            relatedProducts={[]}
        />,
    );

describe('ProductDetailSections', () => {
    test.each([null, '', '   '])('hides overview when both description and categories are empty', (description) => {
        const { container } = renderProductDetailSections(description);

        expect(screen.queryByRole('button', { name: 'Overview' })).not.toBeInTheDocument();
        expect(screen.queryByRole('heading', { name: 'Overview' })).not.toBeInTheDocument();
        expect(container).toBeEmptyDOMElement();
    });

    test.each([null, '<p>Product description</p>'])('links all categories with description %s', (description) => {
        renderProductDetailSections(description, productCategories);

        expect(screen.getByText('Find in categories:', { exact: false })).toHaveTextContent(
            'Find in categories: Coffee, Sale',
        );
        expect(screen.getByRole('link', { name: 'Coffee' })).toHaveAttribute('href', '/coffee');
        expect(screen.getByRole('link', { name: 'Sale' })).toHaveAttribute('href', '/sale');
    });

    test('shows overview navigation and content when description is present', () => {
        renderProductDetailSections('<p>Product description</p>');

        expect(screen.getByRole('button', { name: 'Overview' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument();
        expect(screen.queryByText('Find in categories:', { exact: false })).not.toBeInTheDocument();
        expect(screen.getByText('Product description')).toBeInTheDocument();
    });
});
