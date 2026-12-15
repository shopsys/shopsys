/**
 * @jest-environment jsdom
 */

import { createEditor } from './editor';
import { getWysiwygToolbarItem, registerWysiwygToolbarItem } from './registry';
import Toolbar from './toolbar';
import './toolbarItems';

jest.mock('bazinga-translator', () => ({
    trans: message => message,
}));
jest.mock('@tabler/core', () => ({
    Dropdown: jest.fn().mockImplementation(() => ({ dispose: jest.fn(), hide: jest.fn(), toggle: jest.fn() })),
    Tooltip: jest.fn().mockImplementation(() => ({ dispose: jest.fn(), hide: jest.fn() })),
}));

registerWysiwygToolbarItem('projectSuperscript', {
    icon: '<svg class="project-icon"></svg>',
    title: () => 'Project superscript',
    run: editor => editor.chain().focus().toggleSuperscript().run(),
    isActive: editor => editor.isActive('superscript'),
});

const DEFAULT_TOOLBAR = [
    'bold',
    'italic',
    'underline',
    'strike',
    'subscript',
    'superscript',
    'heading',
    'style',
    'bulletList',
    'orderedList',
    'alignLeft',
    'alignCenter',
    'alignRight',
    'alignJustify',
    'link',
    'image',
    'insertTable',
    'addRow',
    'deleteRow',
    'addColumn',
    'deleteColumn',
    'deleteTable',
    'clearFormatting',
    'source',
];

describe('registry', () => {
    test('a toolbar item registered by a project is rendered when a mode lists it', () => {
        const editorElement = document.createElement('div');
        document.body.append(editorElement);
        const editor = createEditor(editorElement, '<p>text</p>');
        const toolbarElement = document.createElement('div');
        const widget = { isSourceMode: () => false };
        const toolbar = new Toolbar(toolbarElement, { toolbar: ['projectSuperscript'], styles: [] }, editor, widget);
        const button = toolbarElement.querySelector('button');

        expect(toolbarElement.querySelectorAll('button')).toHaveLength(1);
        expect(button.getAttribute('aria-label')).toBe('Project superscript');
        expect(button.querySelector('.project-icon')).not.toBeNull();

        editor.commands.selectAll();
        button.click();

        expect(editor.getHTML()).toBe('<p><sup>text</sup></p>');
        expect(button.getAttribute('aria-pressed')).toBe('true');

        toolbar.destroy();
        editor.destroy();
    });
});

describe('toolbar state', () => {
    test.each([
        ['an image', '<p>text <img src="/a.jpg"></p>', 6],
        ['a figure', '<p>text</p><figure><img src="/a.jpg"><figcaption>C</figcaption></figure>', 6],
    ])('with %s selected every item except the source is disabled', (_name, html, position) => {
        const editor = createEditor(document.createElement('div'), html);
        const widget = { isSourceMode: () => false };
        editor.commands.setNodeSelection(position);

        const enabledItems = DEFAULT_TOOLBAR.filter(
            name => getWysiwygToolbarItem(name).isEnabled?.(editor, widget) !== false,
        );

        expect(editor.state.selection.node.type.name).toMatch(/^(image|figure)$/);
        expect(enabledItems).toEqual(['source']);

        editor.destroy();
    });
});
