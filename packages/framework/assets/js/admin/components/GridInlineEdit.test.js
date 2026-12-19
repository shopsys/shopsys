/**
 * @jest-environment jsdom
 */

import $ from 'jquery';
import Ajax from '../../common/utils/Ajax';
import GridInlineEdit from './GridInlineEdit';

jest.mock('bazinga-translator', () => ({ trans: message => message }));
jest.mock('@shopsys/administration/src/js/utils/confirmWindow', () => ({}));
jest.mock('@shopsys/administration/src/js/utils/modalWindow', () => jest.fn());
jest.mock('../../common/utils/Ajax', () => ({ ajax: jest.fn() }));

test.each([
    [{ success: true, rowHtml: '<tr></tr>' }, 1],
    [{ success: false, errors: ['Required'] }, 0],
])('inline save result %j emits %i confirmations', (result, expectedCount) => {
    document.body.innerHTML =
        '<table><tbody><tr class="js-grid-editing-row"><td><button class="js-inline-edit-save"></button></td></tr></tbody></table>';
    const onSaved = jest.fn();
    document.addEventListener('admin:grid-row-saved', onSaved);
    Ajax.ajax.mockImplementationOnce(({ success }) => success(result));

    try {
        new GridInlineEdit($('table'));
        $('.js-inline-edit-save').trigger('click');

        expect(Ajax.ajax).toHaveBeenCalledTimes(1);
        expect(onSaved).toHaveBeenCalledTimes(expectedCount);
    } finally {
        document.removeEventListener('admin:grid-row-saved', onSaved);
        Ajax.ajax.mockClear();
        document.body.replaceChildren();
    }
});
