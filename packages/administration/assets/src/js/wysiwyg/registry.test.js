/**
 * @jest-environment jsdom
 */

import { Mark } from '@tiptap/core';
import { createEditor, getOutput } from './editor';
import { registerWysiwygExtension } from './registry';

jest.mock('bazinga-translator', () => ({
    trans: message => message,
}));

test('a registered extension is part of every editor created after the registration', () => {
    registerWysiwygExtension(
        Mark.create({
            name: 'projectHighlight',
            parseHTML: () => [{ tag: 'mark' }],
            renderHTML: ({ HTMLAttributes }) => ['mark', HTMLAttributes, 0],
            addCommands() {
                return {
                    toggleProjectHighlight:
                        () =>
                        ({ commands }) =>
                            commands.toggleMark(this.name),
                };
            },
        }),
    );

    const editor = createEditor(null, '<p><mark>a</mark>b</p>');
    editor.commands.setTextSelection({ from: 2, to: 3 });
    editor.commands.toggleProjectHighlight();

    expect(editor.state.doc.firstChild.firstChild.marks.map(mark => mark.type.name)).toEqual(['projectHighlight']);
    expect(getOutput(editor)).toBe('<p><mark>ab</mark></p>');

    editor.destroy();
});
