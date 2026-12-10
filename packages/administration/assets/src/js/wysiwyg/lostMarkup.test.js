/**
 * @jest-environment jsdom
 */

import { findLostMarkup } from './lostMarkup';

jest.mock('bazinga-translator', () => ({
    trans: message => message,
}));

describe('findLostMarkup', () => {
    test('equivalent tags are not reported', () => {
        expect(
            findLostMarkup(
                '<b>a</b><i>b</i><strike>c</strike><del>d</del>',
                '<strong>a</strong><em>b</em><s>c</s><s>d</s>',
            ),
        ).toEqual([]);
    });

    test('bare table structure tags are not reported', () => {
        expect(
            findLostMarkup(
                '<table><thead><tr><th>a</th></tr></thead><tbody><tr><td>b</td></tr></tbody></table>',
                '<table><tbody><tr><th>a</th></tr><tr><td>b</td></tr></tbody></table>',
            ),
        ).toEqual([]);
    });

    test('a lost column width is reported', () => {
        expect(
            findLostMarkup(
                '<table><colgroup><col style="width:200px"></colgroup><tbody><tr><td>a</td></tr></tbody></table>',
                '<table><colgroup><col style="min-width: 25px;"></colgroup><tbody><tr><td>a</td></tr></tbody></table>',
            ),
        ).toEqual([{ type: 'style', tag: 'col', parent: 'table', name: 'width', value: '200px', count: 1 }]);
    });

    test('lost elements, classes, attributes and style declarations are reported', () => {
        expect(
            findLostMarkup(
                '<p class="lead" data-x="1" style="margin-left: 40px; color: red"><font color="red">a</font></p>',
                '<p style="color: red">a</p>',
            ),
        ).toEqual([
            { type: 'class', tag: 'p', parent: '', name: 'lead', count: 1 },
            { type: 'attribute', tag: 'p', parent: '', name: 'data-x', value: '1', count: 1 },
            { type: 'style', tag: 'p', parent: '', name: 'margin-left', value: '40px', count: 1 },
            { type: 'element', tag: 'font', parent: '', count: 1 },
            { type: 'attribute', tag: 'font', parent: '', name: 'color', value: 'red', count: 1 },
        ]);
    });

    test('differently written style values are the same', () => {
        expect(findLostMarkup('<p style="color:#ff0000">a</p>', '<p style="color: rgb(255, 0, 0);">a</p>')).toEqual([]);
    });

    test('comments and conditional comments are reported', () => {
        expect(findLostMarkup('<p>x<!-- keep me --></p><!--[if mso]><p>mso</p><![endif]-->', '<p>x</p>')).toEqual([
            { type: 'comment', count: 2 },
        ]);
    });

    test('lost text is reported', () => {
        expect(findLostMarkup('<p>a</p><title>b</title>', '<p>a</p>')).toEqual([
            { type: 'element', tag: 'title', parent: '', count: 1 },
            { type: 'text', count: 1 },
        ]);
    });

    test('whitespace differences are not reported', () => {
        expect(findLostMarkup('<p>a</p>\n<p> b  c </p>', '<p>a</p><p>b c</p>')).toEqual([]);
    });

    test('an element moved under a different parent is reported', () => {
        expect(findLostMarkup('<a href="/x"><div>a</div></a>', '<div><a href="/x">a</a></div>')).toEqual([
            { type: 'element', tag: 'a', parent: '', count: 1 },
            { type: 'attribute', tag: 'a', parent: '', name: 'href', value: '/x', count: 1 },
            { type: 'element', tag: 'div', parent: 'a', count: 1 },
        ]);
    });

    test('a lost table footer is reported', () => {
        expect(
            findLostMarkup(
                '<table><tfoot><tr><td>a</td></tr></tfoot></table>',
                '<table><tbody><tr><td>a</td></tr></tbody></table>',
            ),
        ).toEqual([
            { type: 'element', tag: 'tfoot', parent: 'table', count: 1 },
            { type: 'element', tag: 'tr', parent: 'tfoot', count: 1 },
        ]);
    });

    test('identical adjacent inline elements merged into one are not reported', () => {
        expect(
            findLostMarkup(
                '<p><span class="a">x</span><span class="a">y</span><strong>z</strong><strong>w</strong></p>',
                '<p><span class="a">xy</span><strong>zw</strong></p>',
            ),
        ).toEqual([]);
    });

    test('identical adjacent blocks are counted separately', () => {
        expect(findLostMarkup('<p class="a">x</p><p class="a">y</p>', '<p class="a">x</p><p>y</p>')).toEqual([
            { type: 'class', tag: 'p', parent: '', name: 'a', count: 1 },
        ]);
    });

    test('alignment written as an attribute is the same as the style', () => {
        expect(
            findLostMarkup(
                '<p align="center">a</p><table><tbody><tr><td align="right">b</td></tr></tbody></table>',
                '<p style="text-align: center">a</p><table><tbody><tr><td style="text-align: right">b</td></tr></tbody></table>',
            ),
        ).toEqual([]);
    });

    test('a column width written as an attribute is the same as the style', () => {
        expect(
            findLostMarkup(
                '<table><colgroup><col width="200"></colgroup><tbody><tr><td>a</td></tr></tbody></table>',
                '<table><colgroup><col style="width: 200px"></colgroup><tbody><tr><td>a</td></tr></tbody></table>',
            ),
        ).toEqual([]);
    });

    test('a lone plain paragraph in a list item or a table cell is not reported', () => {
        expect(
            findLostMarkup(
                '<ul><li><p>a</p><ul><li><p>b</p></li></ul></li></ul><table><tbody><tr><td><p>c</p></td><th><p>d</p></th></tr></tbody></table>',
                '<ul><li>a<ul><li>b</li></ul></li></ul><table><tbody><tr><td>c</td><th>d</th></tr></tbody></table>',
            ),
        ).toEqual([]);
    });
});
