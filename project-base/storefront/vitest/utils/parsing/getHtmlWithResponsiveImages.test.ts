import { getHtmlWithResponsiveImages } from 'utils/parsing/getHtmlWithResponsiveImages';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { defaultTestConfig } from 'vitest/helpers/mockPublicConfig';

const mockGetPublicConfig = vi.hoisted(() => vi.fn());

vi.mock('envConfig', () => ({ getPublicConfig: mockGetPublicConfig }));

const IMAGE_URL = 'https://test1.example.com/content/wysiwyg/image.png';

const getImage = (html: string, options?: Parameters<typeof getHtmlWithResponsiveImages>[1]): HTMLImageElement => {
    const container = document.createElement('div');
    container.innerHTML = getHtmlWithResponsiveImages(html, options);

    return container.querySelector('img') as HTMLImageElement;
};

const getCandidates = (image: HTMLImageElement): string[] =>
    image.srcset.split(', ').map((candidate) => candidate.replace(/^.*\?width=/, ''));

describe('getHtmlWithResponsiveImages', () => {
    beforeEach(() => {
        mockGetPublicConfig.mockReturnValue({ ...defaultTestConfig, cdnDomain: 'https://cdn.example.com' });
    });

    test('offers smaller variants of an image resized in the editor and keeps the original in src', () => {
        const image = getImage(`<p><img alt="TV" src="${IMAGE_URL}" style="width: 800px; height: 770px;" /></p>`);

        expect(image).toHaveAttribute('src', IMAGE_URL);
        expect(image).toHaveAttribute('alt', 'TV');
        expect(image).toHaveAttribute('style', 'width: 800px; height: 770px;');
        expect(image).toHaveAttribute('sizes', '(max-width: 800px) 100vw, 800px');
        expect(image).toHaveAttribute('width', '800');
        expect(image).toHaveAttribute('height', '770');
        expect(image.srcset.startsWith(`${IMAGE_URL}?width=`)).toBe(true);
        // the test runs with the default widths of Next.js
        expect(getCandidates(image).slice(0, 3)).toEqual(['640 640w', '750 750w', '828 828w']);
        expect(image).not.toHaveAttribute('loading');
    });

    test('limits an image wider than the text to the width of the text', () => {
        const image = getImage(`<img width="1728" height="1406" src="${IMAGE_URL}">`);

        expect(image).toHaveAttribute('sizes', '(max-width: 1239px) 100vw, 840px');
        expect(image).toHaveAttribute('width', '1728');
        expect(image).toHaveAttribute('height', '1406');
    });

    test('does not limit an image in a text as wide as the page to the width of an article', () => {
        const image = getImage(`<img width="1200" height="600" src="${IMAGE_URL}">`, { isPageWideContent: true });

        expect(image).toHaveAttribute('sizes', '(max-width: 1200px) 100vw, 1200px');
    });

    test('offers a wider single variant in a text as wide as the page', () => {
        const html = `<div style="display: flex"><img src="${IMAGE_URL}" style="width: 1000px"></div>`;

        expect(getImage(html, { isPageWideContent: true })).toHaveAttribute('srcset', `${IMAGE_URL}?width=1920`);
    });

    test('offers only the normal and the double density for a small image', () => {
        const image = getImage(`<img src="${IMAGE_URL}" style="width: 100px; height: auto" width="100">`);

        expect(getCandidates(image)).toEqual(['128 1x', '256 2x']);
        expect(image).not.toHaveAttribute('sizes');
        expect(image).not.toHaveAttribute('height');
    });

    test.each([
        ['no width', `<img src="${IMAGE_URL}" class="web-custom-image">`],
        ['an automatic width', `<img src="${IMAGE_URL}" width="50" style="width: auto">`],
        ['a relative width', `<img src="${IMAGE_URL}" width="50" style="width: 100%">`],
        ['only a maximum width', `<img src="${IMAGE_URL}" style="max-width: 100%">`],
    ])('offers a single variant without a density descriptor for an image with %s', (_, html) => {
        const image = getImage(html);

        expect(image).toHaveAttribute('srcset', `${IMAGE_URL}?width=1440`);
        expect(image).not.toHaveAttribute('sizes');
    });

    test.each([
        ['a column', '<div class="row"><div class="column">%s</div></div>', 400, 800],
        ['a wide column', '<div class="row my-row"><div class="column">%s</div></div>', 1000, 1440],
        ['a flex container', `<div style="font-family: 'Open Sans'; display: flex">%s</div>`, 700, 1400],
        ['a block with a text', '<div class="gjs-text-with-image gjs-text-with-image-float-left">%s</div>', 150, 300],
    ])('offers a single variant without a density descriptor in %s', (_, layout, width, variantWidth) => {
        const image = getImage(
            layout.replace('%s', `<img src="${IMAGE_URL}" style="width: ${width}px; height: auto">`),
        );

        expect(image).toHaveAttribute('srcset', `${IMAGE_URL}?width=${variantWidth}`);
        expect(image).not.toHaveAttribute('sizes');
    });

    test.each([
        ['a relative URL', '/content/wysiwyg/image.jpg'],
        ['another domain of the shop', 'https://test2.example.com/content/wysiwyg/image.webp'],
        ['the CDN', 'https://cdn.example.com/content/wysiwyg/Demo%20photos/image.jpeg'],
        ['an image outside of the editor storage', 'https://test1.example.com/content/images/blogArticle/600.jpg'],
    ])('resizes an image from %s', (_, src) => {
        expect(getImage(`<img src='${src}'>`)).toHaveAttribute('srcset', `${src}?width=1440`);
    });

    test('encodes spaces, which would split the URL in srcset', () => {
        const image = getImage('<img src="/content/wysiwyg/my image.jpg">');

        expect(image).toHaveAttribute('src', '/content/wysiwyg/my image.jpg');
        expect(image).toHaveAttribute('srcset', '/content/wysiwyg/my%20image.jpg?width=1440');
    });

    test.each([
        ['a foreign domain', '<img src="https://foreign.example.org/content/wysiwyg/image.png" width="400">'],
        ['SVG', '<img src="/content/wysiwyg/image.svg" width="400">'],
        ['GIF, which may be animated', '<img src="/content/wysiwyg/image.gif" width="400">'],
        ['a URL with a query', '<img src="/content/wysiwyg/image.png?width=300" width="400">'],
        ['a data URL', '<img src="data:image/png;base64,iVBORw0KGgo=" width="400">'],
        ['an invalid URL', '<img src="https://" width="400">'],
        ['an own srcset', '<img src="/content/wysiwyg/image.png" srcset="/content/wysiwyg/small.png 2x" width="400">'],
        ['no src', '<img alt="Missing">'],
        ['text without images', '<p>Text with 1 &lt; 2</p>'],
    ])('does not change %s', (_, html) => {
        expect(getHtmlWithResponsiveImages(html)).toBe(html);
    });

    test('does not change a text looking like an image in an attribute of another tag', () => {
        const title = `<img src='${IMAGE_URL}'>`;
        const image = getImage(`<a title="${title}"><img src="${IMAGE_URL}"></a>`);

        expect(image.parentElement).toHaveAttribute('title', title);
        expect(image).toHaveAttribute('srcset', `${IMAGE_URL}?width=1440`);
    });

    test('does not read attributes from a text in the value of another attribute', () => {
        const alt = "Example src='/content/images/other.jpg' width='100' srcset='other.jpg 2x' loading='eager'";
        const image = getImage(`<img alt="${alt}" src="${IMAGE_URL}">`, { areImagesLazy: true });

        expect(image).toHaveAttribute('alt', alt);
        expect(image).toHaveAttribute('srcset', `${IMAGE_URL}?width=1440`);
        expect(image).toHaveAttribute('loading', 'lazy');
    });

    test('loads all images lazily on request and respects the value from the editor', () => {
        const html = [
            `<img src="${IMAGE_URL}" alt="own > other">`,
            '<img src="https://foreign.example.org/image.png" alt="foreign">',
            `<img src="${IMAGE_URL}" alt="eager" loading="eager">`,
        ].join('<p>Text</p>');
        const container = document.createElement('div');
        container.innerHTML = getHtmlWithResponsiveImages(html, { areImagesLazy: true });

        const images = [...container.querySelectorAll('img')];

        expect(images.map((image) => [image.alt, image.getAttribute('loading')])).toEqual([
            ['own > other', 'lazy'],
            ['foreign', 'lazy'],
            ['eager', 'eager'],
        ]);
    });
});
