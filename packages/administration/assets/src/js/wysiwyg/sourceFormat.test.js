import { formatSource } from './sourceFormat';

const removeInsertedWhitespace = (input, formatted) => {
    let inputIndex = 0;
    let result = '';

    for (const character of formatted) {
        if (character === input[inputIndex]) {
            result += character;
            inputIndex += 1;
        } else if (character !== '\n' && character !== '\t') {
            return null;
        }
    }

    return result;
};

describe('formatSource', () => {
    test.each([
        [
            'paragraphs',
            '<h2>Title</h2><p>a <strong>b</strong></p><p>c</p>',
            '<h2>Title</h2>\n<p>a <strong>b</strong></p>\n<p>c</p>',
        ],
        [
            'a list',
            '<ul><li>a</li><li>b<ul><li>c</li></ul></li></ul>',
            '<ul>\n\t<li>a</li>\n\t<li>b<ul>\n\t\t<li>c</li>\n\t</ul>\n\t</li>\n</ul>',
        ],
        [
            'a table',
            '<table><tbody><tr><td>a</td><td>b</td></tr></tbody></table>',
            '<table>\n\t<tbody>\n\t\t<tr>\n\t\t\t<td>a</td>\n\t\t\t<td>b</td>\n\t\t</tr>\n\t</tbody>\n</table>',
        ],
        ['a container', '<div class="grid"><p>a</p></div>', '<div class="grid">\n<p>a</p>\n</div>'],
        ['blocks separated by a space', '<p>a</p> <p>b</p>', '<p>a</p> \n<p>b</p>'],
    ])('breaks block boundaries in %s', (_name, input, expected) => {
        expect(formatSource(input)).toBe(expected);
    });

    test.each([
        ['inline tags', '<p><strong>a</strong><em>b</em> <a href="/x">c</a><br><br>d</p>'],
        ['text between blocks', '<p>a</p>text<p>b</p>'],
        ['preformatted text', '<pre><code>a</code><b>b</b>\n</pre>'],
        ['a script', '<script>if (a<b) { document.write("<p></p><p></p>"); }</script>'],
        ['a style', '<style>p > p { color: red; }</style>'],
        ['a comment', '<!-- <p></p><p></p> -->'],
        ['attribute values', '<span title="<p></p><div>">x</span>'],
        ['a textarea', '<textarea><p></p><p></p></textarea>'],
    ])('leaves %s untouched', (_name, input) => {
        expect(formatSource(input)).toBe(input);
    });

    test.each([
        '<h2>Title</h2><ul><li>a</li></ul><table><tbody><tr><td>x</td></tr></tbody></table><pre>\n x</pre><p>b</p>',
        '<div><div class="grid__item"><p>a</p></div><!-- c --><p>b<br>c</p></div>',
    ])('is idempotent and removing the inserted whitespace gives the input back', input => {
        const formatted = formatSource(input);

        expect(formatted).not.toBe(input);
        expect(formatSource(formatted)).toBe(formatted);
        expect(removeInsertedWhitespace(input, formatted)).toBe(input);
    });
});
