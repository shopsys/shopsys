/**
 * @jest-environment jsdom
 */

import { createEditor, getOutput } from './editor';
import { findLostMarkup } from './lostMarkup';
import { getImageContext, hasStyleClass } from './styles';
import { getStyleOptions } from './toolbarItems';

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

const expectSameMarkup = (actual, expected) => {
    expect(findLostMarkup(expected, actual)).toEqual([]);
    expect(findLostMarkup(actual, expected)).toEqual([]);
};

const output = editor => getOutput(editor);

const PROJECT_MODE = {
    toolbar: [],
    styles: [
        { name: 'lead', title: 'Lead', element: 'paragraph', class_name: 'lead' },
        { name: 'framed', title: 'Framed', element: 'heading', class_name: 'framed' },
        { name: 'checks', title: 'Checks', element: 'bulletList', class_name: 'checks' },
        { name: 'striped', title: 'Striped', element: 'table', class_name: 'striped' },
        { name: 'marker', title: 'Marker', element: 'text', class_name: 'marker' },
        { name: 'border', title: 'Border', element: 'image', class_name: 'image-border' },
    ],
};

describe('block and image styles', () => {
    test.each([
        ['a paragraph', '<p class="intro">a</p>', 2, 'paragraph', '<p class="intro lead">a</p>'],
        ['a list', '<ul class="intro"><li>a</li></ul>', 3, 'bulletList', '<ul class="intro lead"><li>a</li></ul>'],
        [
            'a table',
            '<table class="intro"><tbody><tr><td>a</td></tr></tbody></table>',
            4,
            'table',
            '<table class="intro lead" style="min-width: 25px;"><colgroup><col style="min-width: 25px;"></colgroup><tbody><tr><td>a</td></tr></tbody></table>',
        ],
    ])('a style on %s toggles only its class', async (_name, html, position, element, expected) => {
        const editor = await create(html);
        editor.commands.setTextSelection(position);
        editor.commands.toggleStyleClass(element, 'lead');

        expectSameMarkup(output(editor), expected);
        expect(hasStyleClass(editor.state, element, 'lead')).toBe(true);

        editor.commands.toggleStyleClass(element, 'lead');

        expect(hasStyleClass(editor.state, element, 'lead')).toBe(false);
        expect(output(editor)).toContain('class="intro"');
    });

    test('two image styles can be on at once and the last removed one drops the class', async () => {
        const editor = await create('<p><img src="/a.jpg"></p>');
        editor.commands.setNodeSelection(1);
        editor.commands.toggleStyleClass('image', 'image-border');
        editor.commands.toggleStyleClass('image', 'image-shadow');

        expectSameMarkup(output(editor), '<p><img src="/a.jpg" class="image-border image-shadow"></p>');

        editor.commands.toggleStyleClass('image', 'image-border');
        editor.commands.toggleStyleClass('image', 'image-shadow');

        expect(output(editor)).toBe('<p><img src="/a.jpg"></p>');
        expect(editor.state.selection.node.type.name).toBe('image');
    });
});

describe('text styles', () => {
    test('a text style wraps the selection in a span and removing it drops the span', async () => {
        const editor = await create('<p>one two three</p>');
        editor.commands.setTextSelection({ from: 5, to: 8 });
        editor.commands.toggleStyleClass('text', 'lead');

        expect(output(editor)).toBe('<p>one <span class="lead">two</span> three</p>');
        expect(hasStyleClass(editor.state, 'text', 'lead')).toBe(true);

        editor.commands.toggleStyleClass('text', 'lead');

        expect(output(editor)).toBe('<p>one two three</p>');
    });

    test('a text style is added to a span that covers exactly the selection and keeps its attributes', async () => {
        const editor = await create('<p>one <span style="color: red">two</span> three</p>');
        editor.commands.setTextSelection({ from: 5, to: 8 });
        editor.commands.toggleStyleClass('text', 'lead');

        expectSameMarkup(output(editor), '<p>one <span style="color: red" class="lead">two</span> three</p>');

        editor.commands.toggleStyleClass('text', 'lead');

        expectSameMarkup(output(editor), '<p>one <span style="color: red">two</span> three</p>');
    });
});

describe('style dropdown', () => {
    const getLabels = editor =>
        getStyleOptions(editor, PROJECT_MODE).flatMap(group => group.options.map(option => option.label));

    test('it lists only the styles for the caret position', async () => {
        const editor = await create(
            '<p>a</p><ul><li>b</li></ul><table><tbody><tr><td>c</td></tr></tbody></table><h2>d</h2>',
        );

        editor.commands.setTextSelection(2);
        expect(getLabels(editor)).toEqual(['Lead']);

        editor.commands.setTextSelection(6);
        expect(getLabels(editor)).toEqual(['Lead', 'Checks']);

        editor.commands.setTextSelection(14);
        expect(getLabels(editor)).toEqual(['Lead', 'Striped']);

        editor.commands.setTextSelection({ from: 20, to: 21 });
        expect(getLabels(editor)).toEqual(['Framed', 'Marker']);
    });

    test('an option shows its state and toggles its class', async () => {
        const editor = await create('<p class="lead">a</p>');
        editor.commands.setTextSelection(2);
        const [option] = getStyleOptions(editor, PROJECT_MODE)[0].options;

        expect(option.isActive).toBe(true);

        option.run();

        expect(output(editor)).toBe('<p>a</p>');
    });
});

describe('image context', () => {
    test('a caret in a caption gives the figure, a caret in text gives nothing', async () => {
        const editor = await create('<p>text</p><figure><img src="/a.jpg"><figcaption>Caption</figcaption></figure>');
        editor.commands.setTextSelection(3);

        expect(getImageContext(editor.state)).toBeNull();

        editor.commands.setTextSelection(10);
        const context = getImageContext(editor.state);

        expect(context.node.type.name).toBe('figure');
        expect(editor.state.doc.nodeAt(context.pos)).toBe(context.node);
    });
});
