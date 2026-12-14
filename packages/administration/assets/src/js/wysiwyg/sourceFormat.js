const BLOCK_TAGS = new Set([
    'address',
    'article',
    'aside',
    'blockquote',
    'caption',
    'center',
    'col',
    'colgroup',
    'dd',
    'details',
    'div',
    'dl',
    'dt',
    'fieldset',
    'figcaption',
    'figure',
    'footer',
    'form',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'header',
    'hgroup',
    'hr',
    'li',
    'main',
    'nav',
    'ol',
    'p',
    'pre',
    'section',
    'summary',
    'table',
    'tbody',
    'td',
    'tfoot',
    'th',
    'thead',
    'tr',
    'ul',
]);

const INDENTING_TAGS = new Set(['ul', 'ol', 'table', 'thead', 'tbody', 'tfoot', 'tr']);

const RAW_TEXT_TAGS = new Set(['pre', 'textarea', 'script', 'style']);

const VOID_TAGS = new Set([
    'area',
    'base',
    'br',
    'col',
    'embed',
    'hr',
    'img',
    'input',
    'link',
    'meta',
    'source',
    'track',
    'wbr',
]);

const findTagEnd = (html, start) => {
    let quote = null;

    for (let index = start; index < html.length; index++) {
        const character = html[index];

        if (quote !== null) {
            if (character === quote) {
                quote = null;
            }
        } else if (character === '"' || character === "'") {
            quote = character;
        } else if (character === '>') {
            return index + 1;
        }
    }

    return html.length;
};

const tokenize = html => {
    const tokens = [];
    let index = 0;

    while (index < html.length) {
        const tagStart = html.indexOf('<', index);

        if (tagStart === -1) {
            break;
        }

        if (html.startsWith('<!--', tagStart)) {
            const commentEnd = html.indexOf('-->', tagStart + 4);
            index = commentEnd === -1 ? html.length : commentEnd + 3;
            tokens.push({ type: 'other', start: tagStart, end: index });
            continue;
        }

        const match = /^<(\/?)([a-zA-Z][a-zA-Z0-9-]*)/.exec(html.slice(tagStart, tagStart + 64));

        if (match === null) {
            index =
                html[tagStart + 1] === '!' || html[tagStart + 1] === '?' ? findTagEnd(html, tagStart) : tagStart + 1;
            continue;
        }

        const end = findTagEnd(html, tagStart);
        const name = match[2].toLowerCase();
        const isClosing = match[1] === '/';
        const isVoid = !isClosing && (VOID_TAGS.has(name) || html[end - 2] === '/');
        tokens.push({ type: 'tag', start: tagStart, end, name, isClosing, isVoid });
        index = end;

        if (!isClosing && !isVoid && RAW_TEXT_TAGS.has(name)) {
            const closingStart = html.toLowerCase().indexOf(`</${name}`, end);

            if (closingStart === -1) {
                index = html.length;
            } else {
                index = closingStart;
                tokens.push({ type: 'raw', start: end, end: closingStart });
            }
        }
    }

    return tokens;
};

const isBlock = token => token.type === 'tag' && BLOCK_TAGS.has(token.name);

const isIndenting = token => token.type === 'tag' && INDENTING_TAGS.has(token.name) && !token.isVoid;

const needsBreakAfter = token => isBlock(token) && (token.isClosing || token.isVoid || INDENTING_TAGS.has(token.name));

const needsBreakBefore = token => isBlock(token) && (!token.isClosing || INDENTING_TAGS.has(token.name));

export const formatSource = html => {
    const tokens = tokenize(html);
    let result = '';
    let copied = 0;
    let depth = 0;

    tokens.forEach((token, index) => {
        if (isIndenting(token) && token.isClosing) {
            depth = Math.max(0, depth - 1);
        }

        const previous = tokens[index - 1];

        if (
            previous !== undefined &&
            previous.type === 'tag' &&
            token.type === 'tag' &&
            (needsBreakAfter(previous) || needsBreakBefore(token))
        ) {
            const gap = html.slice(previous.end, token.start);

            if (gap.trim() === '' && !gap.includes('\n')) {
                result += `${html.slice(copied, token.start)}\n${'\t'.repeat(depth)}`;
                copied = token.start;
            }
        }

        if (isIndenting(token) && !token.isClosing) {
            depth += 1;
        }
    });

    return result + html.slice(copied);
};
