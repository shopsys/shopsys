/**
 * @jest-environment jsdom
 */

import { createEditor, getOutput, getTightHtml } from './editor';
import { findLostMarkup } from './lostMarkup';

jest.mock('bazinga-translator', () => ({
    trans: message => message,
}));

const editors = [];

const create = async (html, options = {}, element = null) => {
    const editor = await createEditor(element, html, options);
    editors.push(editor);

    return editor;
};

afterEach(() => {
    for (const editor of editors.splice(0)) {
        editor.destroy();
    }
});

const expectSameMarkup = (actual, expected) => {
    expect(findLostMarkup(expected, actual)).toEqual([]);
    expect(findLostMarkup(actual, expected)).toEqual([]);
};

describe('existing markup survives loading', () => {
    const tableStart = '<table style="min-width: 25px;"><colgroup><col style="min-width: 25px;"></colgroup><tbody>';

    const cases = [
        ['plain text', '<p>Plain text value</p>'],
        [
            'demo product 2 heading',
            '<h1><span style="color:#0000CD">Heading</span></h1><p>Text <strong>bold</strong></p>',
        ],
        [
            'nested font of demo product 126',
            '<h2><strong><font size="3"><font color="maroon">Text</font></font></strong></h2>',
        ],
        [
            'nested spans of CKEditor FontSize and TextColor',
            '<p><span style="font-size:18px"><span style="color:#ff0000">red</span></span></p>',
        ],
        ['bold written as a style', '<p><span style="font-weight: bold">x</span></p>'],
        ['adjacent spans with the same class', '<p><span class="a">x</span><span class="a">y</span></p>'],
        [
            'non-editable div of the demo fixture',
            '<div contenteditable="false" data-act="x" style="position:relative"><p>a</p></div>',
        ],
        ['styled strong', '<p><strong style="font-family:Arial">x</strong></p>'],
        ['div with inline text', '<div class="note">plain div text<br>line</div>'],
        [
            'layout grid',
            '<div class="grid"><div class="grid__item grid__item--1-2"><p>left</p></div><div class="grid__item grid__item--1-2"><p>right</p></div></div>',
        ],
        ['list item starting with a heading', '<ul><li><h3>Title</h3><p>text</p></li></ul>'],
        ['list item with an iframe', '<ul><li><iframe src="https://x.test"></iframe></li></ul>'],
        ['block iframe', '<iframe src="https://www.youtube.com/embed/x" width="560" height="315"></iframe>'],
        ['inline iframe', '<p>Watch <iframe src="https://www.youtube.com/embed/x"></iframe> now</p>'],
        ['inline video', '<p>See <video src="/content/wysiwyg/a.mp4" controls=""></video> here</p>'],
        [
            'image with size and style',
            '<p><img src="/content/wysiwyg/a.jpg" alt="A" width="200" style="border:1px solid red"></p>',
        ],
        ['image embedded as base64', '<p><img src="data:image/png;base64,iVBORw0KGgo=" alt="b"></p>'],
        ['floated image', '<p><img src="/content/wysiwyg/a.jpg" style="float: right; margin: 5px"> text</p>'],
        ['indented paragraph', '<p style="margin-left:40px">indented</p>'],
        ['aligned paragraph', '<p style="text-align: center">centred</p>'],
        ['variable links', '<p><a href="{order_detail_url}" tabindex="0">order</a> {number}</p>'],
        ['link with target', '<p><a href="https://example.com" target="_blank" rel="noopener">x</a></p>'],
        ['paragraph with class and id', '<p class="lead" id="intro">x</p>'],
        ['line break between blocks', '<h2>A</h2><br><h2>B</h2>', '<h2>A</h2><p><br></p><h2>B</h2>'],
        ['code in pre', '<pre>x</pre>', '<pre><code>x</code></pre>'],
        [
            'table attributes',
            '<table border="1" cellpadding="2"><tbody><tr><th scope="col">h</th></tr></tbody></table>',
            '<table border="1" cellpadding="2" style="min-width: 25px;"><colgroup><col style="min-width: 25px;"></colgroup><tbody><tr><th scope="col">h</th></tr></tbody></table>',
        ],
        [
            'cell aligned by an attribute',
            '<table><tbody><tr><td align="center">x</td></tr></tbody></table>',
            `${tableStart}<tr><td style="text-align: center;">x</td></tr></tbody></table>`,
        ],
        [
            'column width written as an attribute',
            '<table><colgroup><col width="200"></colgroup><tbody><tr><td>x</td></tr></tbody></table>',
            '<table style="width: 200px;"><colgroup><col style="width: 200px;"></colgroup><tbody><tr><td colwidth="200">x</td></tr></tbody></table>',
        ],
    ];

    test.each(cases)('%s', async (_name, html, expected = html) => {
        const editor = await create(html);

        expectSameMarkup(getTightHtml(editor), expected);
    });
});

describe('markup the editor cannot keep is reported', () => {
    test.each([
        [
            'a column width',
            '<table><colgroup><col style="width:200px"></colgroup><tbody><tr><td>x</td></tr></tbody></table>',
            [{ type: 'style', tag: 'col', parent: 'table', name: 'width', value: '200px', count: 1 }],
        ],
        ['a comment', '<p>x<!-- note --></p>', [{ type: 'comment', count: 1 }]],
        [
            'a table footer',
            '<table><tfoot><tr><td>x</td></tr></tfoot></table>',
            [
                { type: 'element', tag: 'tfoot', parent: 'table', count: 1 },
                { type: 'element', tag: 'tr', parent: 'tfoot', count: 1 },
            ],
        ],
        [
            'a link around a block',
            '<a href="/x"><div>a</div></a>',
            [
                { type: 'element', tag: 'a', parent: '', count: 1 },
                { type: 'attribute', tag: 'a', parent: '', name: 'href', value: '/x', count: 1 },
                { type: 'element', tag: 'div', parent: 'a', count: 1 },
            ],
        ],
        [
            'a paragraph inside a span',
            '<div><span class="x"><p>a</p></span></div>',
            [{ type: 'element', tag: 'p', parent: 'span', count: 1 }],
        ],
    ])('%s', async (_name, html, expected) => {
        const editor = await create(html);

        expect(findLostMarkup(html, getTightHtml(editor))).toEqual(expected);
    });

    test('an event handler attribute', async () => {
        const html = '<p onclick="alert(1)">x</p>';
        const editor = await create(html);

        expect(getTightHtml(editor)).toBe('<p>x</p>');
        expect(findLostMarkup(html, getTightHtml(editor))).toEqual([
            { type: 'attribute', tag: 'p', parent: '', name: 'onclick', value: 'alert(1)', count: 1 },
        ]);
    });
});

describe('tight lists and cells', () => {
    test.each([
        ['list item', '<ul><li>a</li><li>b</li></ul>'],
        ['table cell', '<table><tbody><tr><td>c</td></tr></tbody></table>'],
    ])('a %s round-trips without a paragraph', async (_name, html) => {
        const editor = await create(html);

        expect(getTightHtml(editor)).not.toContain('<p>');
        expect(findLostMarkup(html, getTightHtml(editor))).toEqual([]);
    });

    test.each([
        ['an item with two paragraphs', '<ul><li><p>a</p><p>b</p></li></ul>'],
        ['an aligned paragraph in an item', '<ul><li><p style="text-align: center;">a</p></li></ul>'],
        ['a nested list', '<ul><li>a<ul><li>b</li></ul></li></ul>'],
    ])('%s keeps its structure', async (_name, html) => {
        const editor = await create(html);

        expect(getTightHtml(editor)).toBe(html);
    });

    test('a CKEditor list is saved unchanged', async () => {
        const html = '<ol><li>one</li><li>two <strong>bold</strong></li></ol>';
        const editor = await create(html);

        expect(getOutput(editor)).toBe(html);
    });
});

describe('editing', () => {
    test('a changed alignment does not keep the old one', async () => {
        const editor = await create('<p style="text-align: center; color: red">x</p>');
        editor.commands.setTextSelection(1);
        editor.commands.setTextAlign('right');

        expectSameMarkup(editor.getHTML(), '<p style="color: red; text-align: right">x</p>');
    });

    test('a link to a variable can be set', async () => {
        const editor = await create('<p>order</p>');
        editor.commands.selectAll();
        editor.commands.setLink({ href: '{order_detail_url}' });

        expect(editor.getHTML()).toBe('<p><a href="{order_detail_url}">order</a></p>');
    });

    test('a new paragraph after the end of a paragraph does not copy its id', async () => {
        const editor = await create('<p id="intro">a</p>');
        editor.commands.setTextSelection(2);
        editor.commands.splitBlock();

        expectSameMarkup(editor.getHTML(), '<p id="intro">a</p><p></p>');
    });
});

const INLINE = { inline: true };

describe('output', () => {
    test('an empty editor gives an empty value', async () => {
        const editor = await create('');

        expect(getOutput(editor)).toBe('');

        editor.commands.insertTable({ rows: 1, cols: 1, withHeaderRow: false });

        expect(getOutput(editor)).toContain('<table');
    });

    test.each([
        ['text with line breaks', 'Dear {fullname},<br><br>text'],
        ['bold text', '<strong>Pay by transfer</strong>'],
        ['variable link', 'Track <a href="{tracking_url}" tabindex="0">here</a> {tracking_number}'],
        ['two paragraphs', '<p>a</p><p>b</p>'],
        ['aligned paragraph', '<p style="text-align: center;">a</p>'],
    ])('an inline field keeps %s', async (_name, html) => {
        const editor = await create(html);

        expectSameMarkup(getOutput(editor, INLINE), html);
        expect(findLostMarkup(html, getTightHtml(editor))).toEqual([]);
    });

    test('an inline field saves a single paragraph without a wrapper and reports no loss', async () => {
        const editor = await create('<p>a</p>');

        expect(getOutput(editor, INLINE)).toBe('a');
        expect(findLostMarkup('<p>a</p>', getTightHtml(editor))).toEqual([]);
    });

    test.each([
        ['an inline', INLINE, 'a<br>b'],
        ['a block', {}, '<p>a</p><p>b</p>'],
    ])('enter in %s field', async (_name, options, output) => {
        const editor = await create('ab', options, document.createElement('div'));
        editor.commands.setTextSelection(2);
        editor.view.someProp('handleKeyDown', handler =>
            handler(editor.view, new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13 })),
        );

        expect(getOutput(editor, options)).toBe(output);
    });

    test('a field that is not inline keeps the wrapper of a single paragraph', async () => {
        const editor = await create('a');

        expect(getOutput(editor)).toBe('<p>a</p>');
    });
});

describe('editing view', () => {
    test('a non-editable container stays editable in the editor', async () => {
        const element = document.createElement('div');
        const editor = await createEditor(element, '<div contenteditable="false"><p>a</p></div>');
        editors.push(editor);

        expect(element.querySelector('.ProseMirror div').hasAttribute('contenteditable')).toBe(false);
        expect(editor.getHTML()).toBe('<div contenteditable="false"><p>a</p></div>');
    });

    test('raw HTML is shown as a placeholder, not as the live element', async () => {
        const element = document.createElement('div');
        const editor = await createEditor(element, '<p>a <iframe src="https://x.test"></iframe></p>');
        editors.push(editor);

        expect(element.querySelector('iframe')).toBeNull();
        expect(element.querySelector('.wysiwyg-raw-html').textContent).toBe('<iframe>');
    });
});
