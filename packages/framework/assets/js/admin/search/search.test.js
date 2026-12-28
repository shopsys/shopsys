/**
 * @jest-environment jsdom
 */

import $ from 'jquery';
import Ajax from '../../common/utils/Ajax';
import Search from './search';

jest.mock('../../common/utils/Ajax', () => ({ ajax: jest.fn() }));

beforeEach(() => {
    jest.useFakeTimers();
    $.fn.filterAllNodes = function (selector) {
        return this.find(selector).addBack(selector);
    };
    document.body.innerHTML = `
        <input class="js-search-input" data-search-callback-url="/admin/search/">
        <div class="js-search-results"><div class="js-search-results__window"></div></div>
    `;
    Search.init($(document.body));
});

afterEach(() => {
    jest.useRealTimers();
    Ajax.ajax.mockClear();
    $(document.body).off().empty();
    $(document).off('click');
    delete $.fn.filterAllNodes;
});

test('short identifiers are searched and late responses cannot replace a newer match', () => {
    const $input = $('.js-search-input');
    $input.val('A').trigger('input');
    jest.advanceTimersByTime(500);
    $input.val('AB').trigger('input');
    jest.advanceTimersByTime(500);

    const [[first], [second]] = Ajax.ajax.mock.calls;
    expect(first.data.search).toBe('A');
    expect(second.data.search).toBe('AB');
    second.success('<a>Second product</a>');
    first.success('<a>First product</a>');
    expect($('.js-search-results__window').text()).toBe('Second product');

    $input.val('').trigger('input');
    jest.advanceTimersByTime(500);
    expect(Ajax.ajax).toHaveBeenCalledTimes(2);
    expect($('.js-search-results__window').text()).toBe('');
});
