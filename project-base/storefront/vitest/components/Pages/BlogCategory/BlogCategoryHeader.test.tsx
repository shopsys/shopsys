import { render, screen } from '@testing-library/react';
import { BlogCategoryHeader } from 'components/Pages/BlogCategory/BlogCategoryHeader';
import { describe, expect, test } from 'vitest';

describe('BlogCategoryHeader', () => {
    test('keeps the paragraph from the editor inside the description when the browser parses the server HTML', () => {
        const { container } = render(
            <BlogCategoryHeader description="<p>News from our blog</p>" heading="Blog" image={null} imageAlt="Blog" />,
        );
        const parsedServerHtml = document.createElement('div');
        parsedServerHtml.innerHTML = container.innerHTML;

        expect(screen.getByText('News from our blog')).toBeInTheDocument();
        expect(parsedServerHtml.innerHTML).toBe(container.innerHTML);
    });
});
