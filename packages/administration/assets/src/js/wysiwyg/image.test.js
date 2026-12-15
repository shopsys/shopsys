/**
 * @jest-environment jsdom
 */

import { NodeSelection } from '@tiptap/pm/state';
import { createEditor, getOutput } from './editor';
import { getDefaultImageWidth } from './extensions';
import { loadNaturalWidth, loadUploadedImage } from './imageToolbar';
import { findLostMarkup } from './lostMarkup';

jest.mock('bazinga-translator', () => ({
    trans: message => message,
}));

const editors = [];

const create = async html => {
    const editor = await createEditor(document.createElement('div'), html);
    editors.push(editor);

    return editor;
};

afterEach(() => {
    for (const editor of editors.splice(0)) {
        editor.destroy();
    }
});

const getImage = editor => {
    const template = document.createElement('template');
    template.innerHTML = getOutput(editor);

    return template.content.querySelector('img');
};

const expectSameMarkup = (actual, expected) => {
    expect(findLostMarkup(expected, actual)).toEqual([]);
    expect(findLostMarkup(actual, expected)).toEqual([]);
};

const expectImageSelectedAt = (editor, position) => {
    expect(editor.state.selection).toBeInstanceOf(NodeSelection);
    expect(editor.state.selection.from).toBe(position);
};

describe('image attributes', () => {
    test('a changed alt text keeps the selection and the style', async () => {
        const editor = await create('<p><img src="/a.jpg" style="border: 1px solid red"> text</p>');
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ alt: 'Alt' });

        expectImageSelectedAt(editor, 1);
        expect(getImage(editor).getAttribute('alt')).toBe('Alt');
        expect(getImage(editor).style.border).toBe('1px solid red');
    });

    test('a float writes only the float and keeps the selection and other declarations', async () => {
        const editor = await create('<p><img src="/a.jpg" style="border: 0"> text</p>');
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ float: 'left' });

        expectImageSelectedAt(editor, 1);
        expect(getImage(editor).style.float).toBe('left');
        expect(getImage(editor).style.margin).toBe('');
        expect(getImage(editor).style.border).not.toBe('');
    });

    test('a removed float keeps the stored margin', async () => {
        const editor = await create('<p><img src="/a.jpg" style="float: right; margin: 5px"> text</p>');
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ float: null });

        expect(getImage(editor).getAttribute('style')).toBe('margin: 5px;');
    });

    test('a width removes the width and height declarations from the style and keeps the others', async () => {
        const editor = await create(
            '<p><img src="/a.jpg" style="width: 200px; border: 1px solid red; height: 100px; float: left"></p>',
        );
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ width: 300 });

        expectImageSelectedAt(editor, 1);
        expect(getImage(editor).getAttribute('width')).toBe('300');
        expect(getImage(editor).style.width).toBe('');
        expect(getImage(editor).style.height).toBe('');
        expect(getImage(editor).style.border).toBe('1px solid red');
        expect(getImage(editor).style.float).toBe('left');
    });

    test('a width on a storage image sets and clears the width parameter and drops the height', async () => {
        const editor = await create(
            '<p><img src="https://shop.test/content/wysiwyg/photos/a.JPG?v=a%20b&amp;flag" width="100" height="50"></p>',
        );
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ width: 300 });

        expectImageSelectedAt(editor, 1);
        expect(getImage(editor).getAttribute('width')).toBe('300');
        expect(getImage(editor).hasAttribute('height')).toBe(false);
        expect(getImage(editor).getAttribute('src')).toBe(
            'https://shop.test/content/wysiwyg/photos/a.JPG?v=a%20b&flag&width=300',
        );

        editor.commands.setImageAttributes({ width: null });

        expect(getImage(editor).hasAttribute('width')).toBe(false);
        expect(getImage(editor).getAttribute('src')).toBe(
            'https://shop.test/content/wysiwyg/photos/a.JPG?v=a%20b&flag',
        );
    });

    test.each([
        ['another host path', 'https://example.com/images/a.jpg'],
        ['a storage file that is not an image', '/content/wysiwyg/manual.pdf'],
    ])('a width leaves the URL of %s untouched', async (_name, src) => {
        const editor = await create(`<p><img src="${src}"></p>`);
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ width: 300 });

        expect(getImage(editor).getAttribute('width')).toBe('300');
        expect(getImage(editor).getAttribute('src')).toBe(src);
    });
});

const ALLOWED_SIZES = [16, 24, 32, 48, 64, 96, 128, 256, 384, 480, 768, 1024, 1440, 1920];

const STORAGE_IMAGE = 'https://shop.test/content/wysiwyg/a.jpg';

describe('responsive image attributes', () => {
    test('a width on a storage image writes a srcset from a quarter of the width up to twice the width', async () => {
        const editor = await create(`<p><img src="${STORAGE_IMAGE}"></p>`);
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ width: 480 }, { naturalWidth: 3000, allowedSizes: ALLOWED_SIZES });

        expect(getImage(editor).getAttribute('srcset')).toBe(
            [128, 256, 384, 480, 768, 1024].map(width => `${STORAGE_IMAGE}?width=${width} ${width}w`).join(', '),
        );
        expect(getImage(editor).getAttribute('sizes')).toBe('(max-width: 480px) 100vw, 480px');
    });

    test('the srcset is capped at the natural width', async () => {
        const editor = await create(`<p><img src="${STORAGE_IMAGE}"></p>`);
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ width: 480 }, { naturalWidth: 600, allowedSizes: ALLOWED_SIZES });

        expect(getImage(editor).getAttribute('srcset')).toBe(
            [128, 256, 384, 480, 600].map(width => `${STORAGE_IMAGE}?width=${width} ${width}w`).join(', '),
        );
    });

    test('the natural width is read from the storage image without the width parameter', async () => {
        const loadedSources = [];
        const imageSpy = jest.spyOn(window, 'Image').mockImplementation(() => {
            const image = new EventTarget();
            Object.defineProperty(image, 'src', {
                set: src => {
                    loadedSources.push(src);
                    image.naturalWidth = 1200;
                    image.dispatchEvent(new Event('load'));
                },
            });

            return image;
        });

        await expect(loadNaturalWidth(`${STORAGE_IMAGE}?width=480`)).resolves.toBe(1200);
        expect(loadedSources).toEqual([STORAGE_IMAGE]);

        imageSpy.mockRestore();
    });

    test.each([
        [2, 1200, 2],
        [null, null, 3],
    ])(
        'an uploaded image is loaded a second apart up to three times (loads on try %p)',
        async (loadingAttempt, naturalWidth, attempts) => {
            jest.useFakeTimers();
            const loadedSources = [];
            const imageSpy = jest.spyOn(window, 'Image').mockImplementation(() => {
                const image = new EventTarget();
                Object.defineProperty(image, 'src', {
                    set: src => {
                        loadedSources.push(src);
                        image.naturalWidth = 1200;
                        image.dispatchEvent(new Event(loadedSources.length === loadingAttempt ? 'load' : 'error'));
                    },
                });

                return image;
            });

            const result = loadUploadedImage(STORAGE_IMAGE);
            await jest.advanceTimersByTimeAsync(999);
            expect(loadedSources).toHaveLength(1);
            await jest.advanceTimersByTimeAsync(5000);

            await expect(result).resolves.toBe(naturalWidth);
            expect(loadedSources).toEqual(Array(attempts).fill(STORAGE_IMAGE));

            imageSpy.mockRestore();
            jest.useRealTimers();
        },
    );

    test('the srcset ends with the largest allowed size', async () => {
        const editor = await create(`<p><img src="${STORAGE_IMAGE}"></p>`);
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ width: 1440 }, { naturalWidth: 5000, allowedSizes: ALLOWED_SIZES });

        expect(getImage(editor).getAttribute('srcset')).toBe(
            [384, 480, 768, 1024, 1440, 1920].map(width => `${STORAGE_IMAGE}?width=${width} ${width}w`).join(', '),
        );
    });

    test('a changed source rewrites the srcset', async () => {
        const editor = await create(`<p><img src="${STORAGE_IMAGE}?width=480" width="480"></p>`);
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes(
            { src: 'https://shop.test/content/wysiwyg/b.png' },
            { naturalWidth: 1000, allowedSizes: ALLOWED_SIZES },
        );

        expect(getImage(editor).getAttribute('src')).toBe('https://shop.test/content/wysiwyg/b.png?width=480');
        expect(getImage(editor).getAttribute('srcset')).toContain(
            'https://shop.test/content/wysiwyg/b.png?width=768 768w',
        );
    });

    test.each([
        ['another URL', 'https://example.com/a.jpg', 480, 3000],
        ['no width', STORAGE_IMAGE, null, 3000],
        ['an unknown natural width', STORAGE_IMAGE, 480, null],
    ])('the srcset and sizes are removed for %s', async (_name, src, width, naturalWidth) => {
        const editor = await create(`<p><img src="${src}" width="300" srcset="${src} 300w" sizes="300px"></p>`);
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ width }, { naturalWidth, allowedSizes: ALLOWED_SIZES });

        expect(getImage(editor).hasAttribute('srcset')).toBe(false);
        expect(getImage(editor).hasAttribute('sizes')).toBe(false);
    });
});

describe('image link', () => {
    test.each([
        ['an image', '<p><img src="/a.jpg"></p>', 1, '<p><a href="/x" tabindex="0"><img src="/a.jpg"></a></p>'],
        [
            'a figure',
            '<figure><img src="/a.jpg"><figcaption>C</figcaption></figure>',
            0,
            '<figure><a href="/x" tabindex="0"><img src="/a.jpg"></a><figcaption>C</figcaption></figure>',
        ],
    ])('a new link on %s gets tabindex 0', async (_name, html, position, expected) => {
        const editor = await create(html);
        editor.commands.setNodeSelection(position);
        editor.commands.setImageLink({ href: '/x', target: null });

        expectSameMarkup(getOutput(editor), expected);
    });

    test.each([
        [
            'an image',
            '<p><a href="/a" title="T"><img src="/a.jpg"></a></p>',
            1,
            '<p><a href="/b" title="T" tabindex="0"><img src="/a.jpg"></a></p>',
        ],
        [
            'a figure',
            '<figure><a href="/a" title="T"><img src="/a.jpg"></a><figcaption>C</figcaption></figure>',
            0,
            '<figure><a href="/b" title="T" tabindex="0"><img src="/a.jpg"></a><figcaption>C</figcaption></figure>',
        ],
    ])('an edited link on %s keeps its attributes and gets tabindex 0', async (_name, html, position, expected) => {
        const editor = await create(html);
        editor.commands.setNodeSelection(position);
        editor.commands.setImageLink({ href: '/b', target: null });

        expectSameMarkup(getOutput(editor), expected);
    });
});

describe('default width', () => {
    const insertImage = async (src, naturalWidth) => {
        const editor = await create('<p>text</p>');
        editor.commands.setTextSelection(5);
        const width = getDefaultImageWidth(src, { naturalWidth, defaultWidth: 768, allowedSizes: ALLOWED_SIZES });
        editor.commands.insertImage({ src, width }, { naturalWidth, allowedSizes: ALLOWED_SIZES });

        return getImage(editor);
    };

    test.each([
        ['a large', 3000, 768],
        ['a small', 300, 300],
        ['an unknown', null, 768],
    ])(
        'a new storage image with %s natural width gets the default width capped by it',
        async (_name, naturalWidth, width) => {
            const image = await insertImage(STORAGE_IMAGE, naturalWidth);

            expect(image.getAttribute('width')).toBe(String(width));
            expect(image.getAttribute('src')).toBe(`${STORAGE_IMAGE}?width=${width}`);
            expect(image.hasAttribute('srcset')).toBe(naturalWidth !== null);
        },
    );

    test('a new image from another site gets no width', async () => {
        const image = await insertImage('https://example.com/a.jpg', 3000);

        expect(image.hasAttribute('width')).toBe(false);
        expect(image.getAttribute('src')).toBe('https://example.com/a.jpg');
        expect(image.hasAttribute('srcset')).toBe(false);
    });

    test.each([
        ['the original width', 2192],
        ['a custom width', 2500],
    ])('%s is capped at the largest allowed size', async (_name, width) => {
        const editor = await create(`<p><img src="${STORAGE_IMAGE}"></p>`);
        editor.commands.setNodeSelection(1);
        editor.commands.setImageAttributes({ width }, { naturalWidth: 2192, allowedSizes: ALLOWED_SIZES });

        expect(getImage(editor).getAttribute('width')).toBe('1920');
        expect(getImage(editor).getAttribute('src')).toBe(`${STORAGE_IMAGE}?width=1920`);
        expect(getImage(editor).getAttribute('sizes')).toBe('(max-width: 1920px) 100vw, 1920px');
    });
});

describe('figure', () => {
    test.each([
        [
            'with a caption',
            '<figure><img src="/a.jpg" alt="A"><figcaption>Caption <strong>bold</strong></figcaption></figure>',
        ],
        [
            'with a link',
            '<figure><a href="https://example.com" target="_blank" rel="noopener"><img src="/a.jpg"></a><figcaption>C</figcaption></figure>',
        ],
        [
            'with a float',
            '<figure style="float: left;"><img src="/a.jpg" width="200"><figcaption>C</figcaption></figure>',
        ],
        ['without a caption', '<figure><img src="/a.jpg"></figure>'],
        [
            'with a class on the image and the figure',
            '<figure class="wide"><img src="/a.jpg" class="image-border"><figcaption>C</figcaption></figure>',
        ],
    ])('a figure %s round-trips unchanged', async (_name, html) => {
        const editor = await create(html);

        expect(getOutput(editor)).toBe(html);
        expect(editor.state.doc.firstChild.type.name).toBe('figure');
    });

    test.each([
        ['two images', '<figure><img src="/a.jpg"><img src="/b.jpg"></figure>'],
        ['other content', '<figure><img src="/a.jpg"><p>text</p></figure>'],
        ['text next to the image', '<figure><img src="/a.jpg">text</figure>'],
    ])('a figure with %s stays a generic container', async (_name, html) => {
        const editor = await create(html);

        expect(editor.state.doc.firstChild.type.name).not.toBe('figure');
        expect(findLostMarkup(html, getOutput(editor))).toEqual([]);
    });

    test('a caption turns an image into a figure and keeps its attributes and link', async () => {
        const editor = await create(
            '<p>before <a href="/x" target="_blank"><img src="/a.jpg" alt="A" width="200" style="float: right; border: 0"></a> after</p>',
        );
        editor.commands.setNodeSelection(8);
        editor.commands.setImageCaption(true);

        expectSameMarkup(
            getOutput(editor),
            '<p>before </p><figure style="float: right"><a href="/x" target="_blank"><img src="/a.jpg" alt="A" width="200" style="border: 0"></a></figure><p> after</p>',
        );
        expect(editor.state.selection.$from.parent.type.name).toBe('figure');

        editor.commands.insertContent('Caption');
        editor.commands.setNodeSelection(editor.state.selection.$from.before());
        editor.commands.setImageCaption(false);

        expectSameMarkup(
            getOutput(editor),
            '<p>before </p><p><a href="/x" target="_blank"><img src="/a.jpg" alt="A" width="200" style="border: 0; float: right"></a></p><p> after</p>',
        );
        expect(editor.state.selection).toBeInstanceOf(NodeSelection);
        expect(editor.state.selection.node.type.name).toBe('image');
    });

    test('a caption on the only image of the document keeps the image', async () => {
        const editor = await create('<p><img src="/a.jpg"></p>');
        editor.commands.setNodeSelection(1);
        editor.commands.setImageCaption(true);

        expectSameMarkup(getOutput(editor), '<figure><img src="/a.jpg"></figure>');
    });

    test('figure attributes keep the selection and change the image', async () => {
        const editor = await create(
            '<figure><img src="/a.jpg" style="width: 100px; border: 0"><figcaption>C</figcaption></figure>',
        );
        editor.commands.setNodeSelection(0);
        editor.commands.setImageAttributes({ width: 300, float: 'left', alt: 'A' });
        editor.commands.setImageLink({ href: '/x', target: null });

        expectImageSelectedAt(editor, 0);
        expectSameMarkup(
            getOutput(editor),
            '<figure style="float: left"><a href="/x" tabindex="0"><img src="/a.jpg" alt="A" width="300" style="border: 0"></a><figcaption>C</figcaption></figure>',
        );

        editor.commands.setImageLink(null);

        expectSameMarkup(
            getOutput(editor),
            '<figure style="float: left"><img src="/a.jpg" alt="A" width="300" style="border: 0"><figcaption>C</figcaption></figure>',
        );
    });
});
