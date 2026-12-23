import { render, screen } from '@testing-library/react';
import { ProductDetailOverviewSection } from 'components/Pages/ProductDetail/ProductDetailSections/ProductDetailOverviewSection';
import { createRef } from 'react';
import { expect, test, vi } from 'vitest';

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string) => key,
    }),
}));

test('loads images in the product description lazily', () => {
    render(
        <ProductDetailOverviewSection
            description='<img alt="Photo" src="/content/wysiwyg/photo.jpg">'
            sectionRef={createRef()}
        />,
    );

    expect(screen.getByAltText('Photo')).toHaveAttribute('loading', 'lazy');
});
