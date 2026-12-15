/**
 * @jest-environment jsdom
 */

import { createEditor, getOutput } from './editor';
import { findLostMarkup } from './lostMarkup';
import Popover, { getField } from './popover';

jest.mock('bazinga-translator', () => ({
    trans: message => message,
}));

jest.mock('@tabler/core', () => ({
    Popper: { createPopper: () => ({ update: () => {}, forceUpdate: () => {}, destroy: () => {} }) },
    Tooltip: class {
        dispose() {}
    },
}));

const cleanups = [];

afterEach(() => {
    for (const cleanup of cleanups.splice(0)) {
        cleanup();
    }
});

const createLinkPopover = async (html, selection) => {
    const editor = await createEditor(document.createElement('div'), html);
    const element = document.createElement('div');
    document.body.append(element);
    const popover = new Popover(element, editor, {
        root: document.body,
        boundary: document.body,
        mediaPickerUrl: '',
        getBounds: () => ({ top: 0, bottom: 1000 }),
    });
    jest.spyOn(popover, 'scrollIntoView').mockImplementation(() => {});
    cleanups.push(() => {
        popover.destroy();
        editor.destroy();
        element.remove();
    });

    editor.commands.setTextSelection(selection);
    popover.openLinkForm();

    return { editor, element };
};

const expectSameMarkup = (actual, expected) => {
    expect(findLostMarkup(expected, actual)).toEqual([]);
    expect(findLostMarkup(actual, expected)).toEqual([]);
};

const applyUrl = (element, url) => {
    getField(element, 'url').value = url;
    element.querySelector('[data-popover-action="apply"]').click();
};

describe('link form', () => {
    test.each([
        ['selected text', { from: 1, to: 6 }, '<p><a href="/x" tabindex="0">order</a></p>'],
        ['an empty selection', 6, '<p>order<a href="/x" tabindex="0">/x</a></p>'],
    ])('a new link on %s gets tabindex 0', async (_name, selection, expected) => {
        const { editor, element } = await createLinkPopover('<p>order</p>', selection);

        applyUrl(element, '/x');

        expectSameMarkup(getOutput(editor), expected);
    });

    test('an edited link keeps its attributes and gets tabindex 0', async () => {
        const { editor, element } = await createLinkPopover('<p><a href="/a" title="T">order</a></p>', 3);

        applyUrl(element, '/b');

        expectSameMarkup(getOutput(editor), '<p><a href="/b" title="T" tabindex="0">order</a></p>');
    });
});
