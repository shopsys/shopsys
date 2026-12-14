/**
 * @jest-environment jsdom
 */

import { createEditor, getOutput } from './editor';
import { getWysiwygToolbarItem } from './registry';
import './toolbarItems';

jest.mock('bazinga-translator', () => ({
    trans: message => message,
}));

const editors = [];

const create = async html => {
    const element = document.createElement('div');
    document.body.append(element);
    const editor = await createEditor(element, html);
    editors.push(editor);

    return editor;
};

afterEach(() => {
    for (const editor of editors.splice(0)) {
        editor.destroy();
    }

    document.body.replaceChildren();
});

const output = editor => getOutput(editor);

const typeText = (editor, text) => editor.view.dispatch(editor.state.tr.insertText(text));

const pressArrowRight = editor =>
    editor.view.someProp('handleKeyDown', handler =>
        handler(editor.view, new KeyboardEvent('keydown', { key: 'ArrowRight', keyCode: 39 })),
    ) === true;

const isLit = (editor, name) => getWysiwygToolbarItem(name).isActive(editor);

const click = (editor, name) => getWysiwygToolbarItem(name).run(editor);

describe('alignment', () => {
    test('an unaligned and an explicitly left aligned block light the same button', async () => {
        const editor = await create('<p>a</p><p style="text-align: left">b</p>');

        editor.commands.setTextSelection(2);
        expect(isLit(editor, 'alignLeft')).toBe(true);

        editor.commands.setTextSelection(5);
        expect(isLit(editor, 'alignLeft')).toBe(true);

        editor.commands.selectAll();
        expect(isLit(editor, 'alignLeft')).toBe(true);
        expect(isLit(editor, 'alignCenter')).toBe(false);
    });

    test('a mixed selection lights no button', async () => {
        const editor = await create('<p style="text-align: center">a</p><p>b</p>');
        editor.commands.selectAll();

        expect(['alignLeft', 'alignCenter', 'alignRight', 'alignJustify'].some(name => isLit(editor, name))).toBe(
            false,
        );
    });

    test('a click on the lit button removes the alignment', async () => {
        const editor = await create('<p style="text-align: center">a</p>');
        editor.commands.setTextSelection(2);
        click(editor, 'alignCenter');

        expect(output(editor)).toBe('<p>a</p>');
        expect(isLit(editor, 'alignLeft')).toBe(true);
    });

    test('left removes the alignment and an unlit button sets it', async () => {
        const editor = await create('<p style="text-align: left">a</p>');
        editor.commands.setTextSelection(2);
        click(editor, 'alignLeft');

        expect(output(editor)).toBe('<p>a</p>');

        click(editor, 'alignRight');

        expect(output(editor)).toBe('<p style="text-align: right;">a</p>');
    });
});

describe('clear formatting', () => {
    test('with only a caret after a centred quote and enter, the next text is a plain paragraph', async () => {
        const editor = await create('<blockquote><p style="text-align: center"><strong>abc</strong></p></blockquote>');
        editor.commands.setTextSelection(5);
        editor.commands.splitBlock();
        editor.commands.clearFormatting();
        typeText(editor, 'x');

        expect(output(editor)).toBe(
            '<blockquote><p style="text-align: center;"><strong>abc</strong></p></blockquote><p>x</p>',
        );
        expect(isLit(editor, 'bold')).toBe(false);
    });

    test('select all clears a heading, nested quotes, marks and spans but keeps the table and the link', async () => {
        const editor = await create(
            '<h2 style="text-align: right">Title</h2>' +
                '<blockquote><blockquote><p>quoted</p></blockquote></blockquote>' +
                '<table><tbody><tr><td><strong>cell</strong></td></tr></tbody></table>' +
                '<p><a href="/x"><span style="color: red">link</span></a></p>',
        );
        editor.commands.selectAll();
        editor.commands.clearFormatting();
        const html = output(editor);

        expect(html).toMatch(/^<p>Title<\/p><p>quoted<\/p><table[^>]*>/);
        expect(html).toContain('<td>cell</td>');
        expect(html).toMatch(/<p><a href="\/x">link<\/a><\/p>$/);
    });
});

describe('arrow right leaves the formatting at the caret', () => {
    test.each([
        ['superscript at the end of a block', '<p>text<sup>TM</sup></p>', 7, '<p>text<sup>TM</sup>x</p>'],
        ['superscript in the middle of text', '<p>text<sup>TM</sup>more</p>', 7, '<p>text<sup>TM</sup>xmore</p>'],
        [
            'the inner of nested marks',
            '<p><strong>a<sup>b</sup>c</strong></p>',
            3,
            '<p><strong>a<sup>b</sup>xc</strong></p>',
        ],
        ['a link', '<p><a href="/x">link</a></p>', 5, '<p><a href="/x">link</a>x</p>'],
        ['a preserved span', '<p><span class="a">span</span></p>', 5, '<p><span class="a">span</span>x</p>'],
    ])('%s', async (_name, html, caret, expected) => {
        const editor = await create(html);
        editor.commands.setTextSelection(caret);
        pressArrowRight(editor);

        expect(output(editor)).toBe(html);

        typeText(editor, 'x');

        expect(output(editor)).toBe(expected);
    });

    test('with the selected text that was just made superscript, one press leaves it', async () => {
        const editor = await create('<p>textTM</p>');
        editor.commands.setTextSelection({ from: 5, to: 7 });
        click(editor, 'superscript');

        expect(pressArrowRight(editor)).toBe(true);
        expect(editor.state.selection.empty).toBe(true);
        expect(editor.state.selection.from).toBe(7);
        expect(isLit(editor, 'superscript')).toBe(false);

        typeText(editor, 'x');

        expect(output(editor)).toBe('<p>text<sup>TM</sup>x</p>');
    });
});
