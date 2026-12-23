import { render, screen } from '@testing-library/react';
import { SkeletonModuleWishlist } from 'components/Blocks/Skeleton/SkeletonModuleWishlist';
import { describe, expect, test, vi } from 'vitest';

vi.mock('components/Blocks/Skeleton/SkeletonModuleProductListItem', () => ({
    SkeletonModuleProductListItem: () => <div data-testid="wishlist-skeleton-item" />,
}));

describe('SkeletonModuleWishlist', () => {
    test('renders five items in five columns on extra wide screens', () => {
        render(<SkeletonModuleWishlist />);

        const skeletonItems = screen.getAllByTestId('wishlist-skeleton-item');

        expect(skeletonItems).toHaveLength(5);
        expect(skeletonItems[0].parentElement).toHaveClass('xxl:grid-cols-5');
    });

    test('renders three items in at most three columns next to the customer account menu', () => {
        render(<SkeletonModuleWishlist isInCustomerAccount />);

        const skeletonItems = screen.getAllByTestId('wishlist-skeleton-item');

        expect(skeletonItems).toHaveLength(3);
        expect(skeletonItems[0].parentElement).toHaveClass('vl:grid-cols-3');
        expect(skeletonItems[0].parentElement).not.toHaveClass('xl:grid-cols-4');
    });

    test('renders placeholders for the title and the controls of the standalone page', () => {
        const { container } = render(<SkeletonModuleWishlist />);

        // Title, remove button, count and two view toggles
        expect(container.querySelectorAll('.custom-loading-skeleton')).toHaveLength(5);
    });

    test('renders placeholders for the page hero with its actions and the controls in the customer account', () => {
        const { container } = render(<SkeletonModuleWishlist isInCustomerAccount />);

        // Page hero: icon, title, two description lines and two actions; controls: count and two view toggles
        expect(container.querySelectorAll('.custom-loading-skeleton')).toHaveLength(9);
    });
});
