/**
 * @jest-environment jsdom
 */

import ConfirmWindow from '@shopsys/administration/src/js/utils/confirmWindow';
import Translator from 'bazinga-translator';
import $ from 'jquery';
import MassActionConfirm from './MassActionConfirm';

jest.mock('bazinga-translator', () => ({
    transChoice: jest.fn((message, count) => `${message} (${count})`),
}));
jest.mock('@shopsys/administration/src/js/utils/confirmWindow', () => ({
    show: jest.fn(),
}));

beforeAll(() => {
    $.fn.filterAllNodes = function (selector) {
        return this.find(selector).addBack(selector);
    };
});

beforeEach(() => {
    document.body.innerHTML = `
        <select class="js-mass-action-select-type">
            <option value="selectTypeChecked" selected>Only checked products</option>
        </select>
        <select class="js-mass-action-value">
            <option value="1" data-confirm-action="hide">Hide</option>
            <option value="0" data-confirm-action="display">Display</option>
        </select>
        <input type="checkbox" class="js-grid-mass-action-select-row" checked>
        <input type="checkbox" class="js-grid-mass-action-select-row" checked>
        <input type="checkbox" class="js-grid-mass-action-select-row" checked>
        <input type="checkbox" class="js-grid-mass-action-select-row">
        <button type="submit" class="js-mass-action-submit"></button>
    `;

    MassActionConfirm.isConfirmed = false;
    Translator.transChoice.mockClear();
    ConfirmWindow.show.mockClear();
});

const confirmMessageKeys = {
    hide: 'Do you really want to hide %count% product?|Do you really want to hide %count% products?',
    display: 'Do you really want to display %count% product?|Do you really want to display %count% products?',
};

test.each(Object.entries(confirmMessageKeys))('confirm of the %s action uses its own message', (action, key) => {
    $(`.js-mass-action-value option[data-confirm-action="${action}"]`).prop('selected', true);
    MassActionConfirm.init($(document.body));

    $('.js-mass-action-submit').trigger('click');

    expect(Translator.transChoice).toHaveBeenCalledWith(key, 3);
    expect(ConfirmWindow.show).toHaveBeenCalledWith(expect.objectContaining({ content: `${key} (3)` }));
});
