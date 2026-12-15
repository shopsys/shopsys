/**
 * @jest-environment jsdom
 */

import SourceHighlight from './sourceHighlight';

const createOverlay = value => {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    const pre = document.createElement('pre');
    const code = document.createElement('code');
    pre.append(code);
    document.body.append(pre, textarea);

    return { textarea, code, highlight: new SourceHighlight(textarea, code) };
};

afterEach(() => {
    document.body.replaceChildren();
});

describe('source highlight', () => {
    test('the overlay shows the textarea text with highlighted markup', async () => {
        const value = '<p class="a">text &amp; <!-- note --></p>\n';
        const { textarea, code, highlight } = createOverlay(value);
        await highlight.load();

        expect(code.textContent).toBe(`${value} `);
        expect(code.querySelector('.token.tag')).not.toBeNull();
        expect(code.querySelector('.token.attr-value')).not.toBeNull();
        expect(code.querySelector('.token.comment')).not.toBeNull();
        expect(textarea.value).toBe(value);
    });

    test('typing re-renders the overlay and never changes the textarea value', async () => {
        const { textarea, code, highlight } = createOverlay('<p>a</p>');
        await highlight.load();
        textarea.value = '<p>a</p><script>x</script>';
        textarea.dispatchEvent(new Event('input'));

        expect(code.textContent).toBe('<p>a</p><script>x</script>');
        expect(textarea.value).toBe('<p>a</p><script>x</script>');
        expect(document.querySelectorAll('script')).toHaveLength(0);
    });
});
