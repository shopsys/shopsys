/**
 * @jest-environment jsdom
 */

import { fixTables } from '@tiptap/pm/tables';
import { createEditor, getOutput } from './editor';
import TextareaSync from './textareaSync';

jest.mock('bazinga-translator', () => ({
    trans: message => message,
}));

const editors = [];

const createSyncedEditor = async html => {
    const textarea = document.createElement('textarea');
    textarea.value = html;
    const onChange = jest.fn();
    textarea.addEventListener('change', onChange);

    const editor = await createEditor(document.createElement('div'), html);
    editors.push(editor);
    const sync = new TextareaSync(editor, textarea, () => getOutput(editor));

    return { editor, textarea, onChange, sync };
};

afterEach(() => {
    for (const editor of editors.splice(0)) {
        editor.destroy();
    }
});

describe('textarea sync', () => {
    test('loading normalised markup does not write the textarea', async () => {
        const html = '<p><b>bold</b> <i>italic</i></p>\n<ul><li>item</li></ul>';
        const { editor, textarea, onChange } = await createSyncedEditor(html);
        editor.commands.setTextSelection(3);

        expect(textarea.value).toBe(html);
        expect(onChange).not.toHaveBeenCalled();
    });

    test('table fixing does not write the textarea', async () => {
        const html = '<table><tbody><tr><td>a</td><td>b</td></tr><tr><td>c</td></tr></tbody></table>';
        const { editor, textarea, onChange } = await createSyncedEditor(html);
        editor.view.dispatch(fixTables(editor.state));

        expect(getOutput(editor)).not.toBe(html);
        expect(textarea.value).toBe(html);
        expect(onChange).not.toHaveBeenCalled();
    });

    test('an edit writes the output and undo restores the original value', async () => {
        const html = '<p><b>bold</b></p>';
        const { editor, textarea, onChange } = await createSyncedEditor(html);
        editor.commands.insertContentAt(1, 'x');

        expect(textarea.value).toBe('<p><strong>xbold</strong></p>');
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0][0].bubbles).toBe(true);

        editor.commands.undo();

        expect(textarea.value).toBe(html);
        expect(onChange).toHaveBeenCalledTimes(2);
    });
});
