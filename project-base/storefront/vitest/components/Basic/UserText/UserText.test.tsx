import { render, screen } from '@testing-library/react';
import { UserText } from 'components/Basic/UserText/UserText';
import { describe, expect, test } from 'vitest';

const HTML_WITH_IMAGE = '<p>Text</p><img alt="Photo" src="/content/wysiwyg/photo.jpg">';

describe('UserText images', () => {
    test.each([false, true])('offers a resized image, article editor: %s', (isGrapesJs) => {
        render(<UserText htmlContent={HTML_WITH_IMAGE} isGrapesJs={isGrapesJs} />);

        expect(screen.getByAltText('Photo')).toHaveAttribute('srcset', '/content/wysiwyg/photo.jpg?width=1440');
        expect(screen.getByAltText('Photo')).not.toHaveAttribute('loading');
    });

    test('loads images lazily on request', () => {
        render(<UserText areImagesLazy htmlContent={HTML_WITH_IMAGE} />);

        expect(screen.getByAltText('Photo')).toHaveAttribute('loading', 'lazy');
    });
});
