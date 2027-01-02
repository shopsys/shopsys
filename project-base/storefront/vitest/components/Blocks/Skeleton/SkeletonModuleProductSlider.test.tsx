import { render } from '@testing-library/react';
import { SkeletonModuleProductSlider } from 'components/Blocks/Skeleton/SkeletonModuleProductSlider';
import { describe, expect, test } from 'vitest';

describe('SkeletonModuleProductSlider', () => {
    test('shows a skeleton of the default product card for every visible slider item', () => {
        const { container } = render(
            <SkeletonModuleProductSlider isHeadingHidden variant="basketPopup" visibleSliderItems={4} />,
        );

        const productSkeletons = container.querySelectorAll('.bg-skeleton-less');
        const firstProductSkeleton = productSkeletons.item(0);

        expect(productSkeletons).toHaveLength(4);
        expect(firstProductSkeleton).toHaveClass('border', 'border-transparent');
        expect(firstProductSkeleton.querySelector('.h-45')).toBeInTheDocument();
        expect(firstProductSkeleton.lastElementChild).toHaveClass('h-9', 'w-full');
    });
});
