import { render, screen } from '@testing-library/react';
import { CountBadge } from 'components/Basic/CountBadge/CountBadge';
import { describe, expect, test } from 'vitest';

describe('CountBadge', () => {
    test('shows the count', () => {
        render(<CountBadge count={12} />);

        expect(screen.getByText('12')).toHaveClass('bg-count-badge-bg');
    });

    test('shows the products saved to a list in their own color', () => {
        render(<CountBadge count={3} variant="saved" />);

        expect(screen.getByText('3')).toHaveClass('bg-count-badge-bg-saved');
    });

    test.each(['default', 'saved', 'accent'] as const)('renders nothing for zero in the %s variant', (variant) => {
        const { container } = render(<CountBadge count={0} variant={variant} />);

        expect(container).toBeEmptyDOMElement();
    });

    test('shows zero in a tag, where it is a real count of the records', () => {
        render(<CountBadge isActive count={0} variant="tag" />);

        expect(screen.getByText('0')).toHaveClass('bg-background-default');
    });
});
