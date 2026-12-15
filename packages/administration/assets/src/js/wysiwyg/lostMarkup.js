import { isTightParagraph } from './editor';
import { INLINE_TAGS } from './preservation';

const EQUIVALENT_TAGS = {
    b: 'strong',
    i: 'em',
    strike: 's',
    del: 's',
};

const STRUCTURAL_TAGS = new Set(['tbody', 'thead', 'colgroup', 'col']);

const TRANSPARENT_PARENT_TAGS = new Set(['p', 'tbody', 'thead', 'colgroup']);

const ALIGNABLE_TAGS = new Set(['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'td', 'th']);

const MERGEABLE_TAGS = new Set([
    ...INLINE_TAGS,
    'a',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'strike',
    'del',
    'sub',
    'sup',
    'code',
]);

const getTag = element => EQUIVALENT_TAGS[element.localName] ?? element.localName;

const getParentTag = element => {
    let parent = element.parentElement;

    while (parent !== null && TRANSPARENT_PARENT_TAGS.has(parent.localName)) {
        parent = parent.parentElement;
    }

    return parent === null ? '' : getTag(parent);
};

const normalizeStyleValue = (property, value) => {
    const probe = document.createElement('div');
    probe.style.setProperty(property, value);

    return probe.style.getPropertyValue(property) || value;
};

const repeatsPreviousSibling = element => {
    const previous = element.previousSibling;

    return (
        previous !== null &&
        previous.nodeType === Node.ELEMENT_NODE &&
        MERGEABLE_TAGS.has(element.localName) &&
        getTag(previous) === getTag(element) &&
        previous.attributes.length === element.attributes.length &&
        [...element.attributes].every(({ name, value }) => previous.getAttribute(name) === value)
    );
};

const getStyleDeclarations = element => {
    const declarations = [];

    for (const declaration of (element.getAttribute('style') ?? '').split(';')) {
        const separator = declaration.indexOf(':');

        if (separator !== -1) {
            declarations.push([
                declaration.slice(0, separator).trim().toLowerCase(),
                declaration.slice(separator + 1).trim(),
            ]);
        }
    }

    if (ALIGNABLE_TAGS.has(element.localName) && element.hasAttribute('align')) {
        declarations.push(['text-align', element.getAttribute('align')]);
    }

    if (element.localName === 'col' && /^\d+$/.test(element.getAttribute('width') ?? '')) {
        declarations.push(['width', `${element.getAttribute('width')}px`]);
    }

    return declarations;
};

const isAttributeExpressedAsStyle = (element, name) =>
    (name === 'align' && ALIGNABLE_TAGS.has(element.localName)) ||
    (name === 'width' && element.localName === 'col' && /^\d+$/.test(element.getAttribute('width')));

const describe = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    const items = new Map();

    const add = item => {
        const key = JSON.stringify(item);
        const existing = items.get(key);

        if (existing === undefined) {
            items.set(key, { item, count: 1 });
        } else {
            existing.count += 1;
        }
    };

    for (const element of template.content.querySelectorAll('*')) {
        if (repeatsPreviousSibling(element)) {
            continue;
        }

        const tag = getTag(element);
        const parent = getParentTag(element);

        if (!STRUCTURAL_TAGS.has(tag) && !isTightParagraph(element)) {
            add({ type: 'element', tag, parent });
        }

        for (const { name, value } of element.attributes) {
            if (name === 'class') {
                for (const className of value.split(/\s+/).filter(item => item !== '')) {
                    add({ type: 'class', tag, parent, name: className });
                }
            } else if (name !== 'style' && !isAttributeExpressedAsStyle(element, name)) {
                add({ type: 'attribute', tag, parent, name, value });
            }
        }

        for (const [property, value] of getStyleDeclarations(element)) {
            add({ type: 'style', tag, parent, name: property, value: normalizeStyleValue(property, value) });
        }
    }

    const commentWalker = document.createTreeWalker(template.content, NodeFilter.SHOW_COMMENT);
    let commentCount = 0;

    while (commentWalker.nextNode()) {
        commentCount += 1;
    }

    return {
        items,
        commentCount,
        text: template.content.textContent.replace(/\s+/g, ''),
    };
};

export const findLostMarkup = (originalHtml, outputHtml) => {
    const original = describe(originalHtml);
    const output = describe(outputHtml);
    const lost = [];

    for (const [key, { item, count }] of original.items) {
        const missing = count - (output.items.get(key)?.count ?? 0);

        if (missing > 0) {
            lost.push({ ...item, count: missing });
        }
    }

    if (original.commentCount > output.commentCount) {
        lost.push({ type: 'comment', count: original.commentCount - output.commentCount });
    }

    if (original.text !== output.text) {
        lost.push({ type: 'text', count: 1 });
    }

    return lost;
};
