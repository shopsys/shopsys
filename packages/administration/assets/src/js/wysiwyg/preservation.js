import { Extension, getExtensionField, Mark, Node } from '@tiptap/core';
import Translator from 'bazinga-translator';

const CONTAINER_TAGS = [
    'div',
    'section',
    'article',
    'aside',
    'header',
    'footer',
    'nav',
    'main',
    'figure',
    'figcaption',
    'address',
    'hgroup',
    'center',
    'details',
    'summary',
    'dl',
    'dt',
    'dd',
];

const BLOCK_TAGS = new Set([
    ...CONTAINER_TAGS,
    'p',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'ul',
    'ol',
    'li',
    'table',
    'blockquote',
    'pre',
    'hr',
    'form',
]);

export const RAW_HTML_TAGS = [
    'iframe',
    'object',
    'embed',
    'video',
    'audio',
    'picture',
    'svg',
    'math',
    'canvas',
    'script',
    'noscript',
    'style',
    'form',
    'template',
];

export const INLINE_TAGS = [
    'font',
    'span',
    'abbr',
    'acronym',
    'cite',
    'q',
    'small',
    'big',
    'mark',
    'kbd',
    'samp',
    'var',
    'dfn',
    'time',
    'data',
    'bdi',
    'bdo',
    'ins',
    'tt',
];

const BLOCK_SELECTOR = [...BLOCK_TAGS].join(',');

const TEXTBLOCK_CONTEXT = 'paragraph/|heading/|genericTextblock/';

const FALLBACK_PRIORITY = 20;

const RAW_HTML_TYPES = ['rawHtmlBlock', 'rawHtmlInline'];

const isFloated = element => ['left', 'right'].includes(element.style.float);

const MODELLED_STYLE_PROPERTIES = {
    paragraph: () => ['text-align'],
    heading: () => ['text-align'],
    tableCell: () => ['text-align'],
    tableHeader: () => ['text-align'],
    image: element => (isFloated(element) ? ['float'] : []),
    figure: element => (isFloated(element) ? ['float'] : []),
};

const TYPES_WITH_ATTRIBUTES_FROM_CHILDREN = ['figure'];

export const splitStyle = style =>
    style
        .split(';')
        .map(declaration => declaration.trim())
        .filter(declaration => declaration !== '');

const isEventHandlerAttribute = name => name.toLowerCase().startsWith('on');

export const getStylePropertyName = declaration => declaration.split(':')[0].trim().toLowerCase();

export const collectUnmodelledAttributes = (element, typeName, modelledAttributeNames) => {
    const attributes = {};
    const excludedStyleProperties = MODELLED_STYLE_PROPERTIES[typeName]?.(element) ?? [];

    for (const { name, value } of element.attributes) {
        if (modelledAttributeNames.includes(name) || isEventHandlerAttribute(name)) {
            continue;
        }

        if (name === 'style' && excludedStyleProperties.length > 0) {
            const declarations = splitStyle(value).filter(
                declaration => !excludedStyleProperties.includes(getStylePropertyName(declaration)),
            );

            if (declarations.length > 0) {
                attributes.style = declarations.join('; ');
            }

            continue;
        }

        attributes[name] = value;
    }

    return Object.keys(attributes).length > 0 ? attributes : null;
};

const getModelledAttributeNames = extension => {
    if (TYPES_WITH_ATTRIBUTES_FROM_CHILDREN.includes(extension.name)) {
        return [];
    }

    const addAttributes = getExtensionField(extension, 'addAttributes', {
        name: extension.name,
        options: extension.options,
        storage: extension.storage,
    });

    return addAttributes ? Object.keys(addAttributes() ?? {}) : [];
};

export const PreservedAttributes = Extension.create({
    name: 'preservedAttributes',

    addGlobalAttributes() {
        return this.extensions
            .filter(extension => !['doc', 'text', ...RAW_HTML_TYPES].includes(extension.name))
            .map(extension => {
                const modelledAttributeNames = getModelledAttributeNames(extension);

                return {
                    types: [extension.name],
                    attributes: {
                        htmlAttributes: {
                            default: null,
                            keepOnSplit: false,
                            parseHTML: element =>
                                collectUnmodelledAttributes(element, extension.name, modelledAttributeNames),
                            renderHTML: attributes => attributes.htmlAttributes ?? {},
                        },
                    },
                };
            });
    },
});

const hasBlockContent = element => element.querySelector(BLOCK_SELECTOR) !== null;

const tagAttribute = {
    tag: {
        default: 'div',
        rendered: false,
        parseHTML: element => element.localName,
    },
};

const createContainerView = ({ node, HTMLAttributes }) => {
    const dom = document.createElement(node.attrs.tag);

    for (const [name, value] of Object.entries(HTMLAttributes)) {
        if (name !== 'contenteditable' && value !== null && value !== undefined) {
            dom.setAttribute(name, value);
        }
    }

    return { dom, contentDOM: dom };
};

export const GenericBlock = Node.create({
    name: 'genericBlock',
    group: 'block',
    content: 'block+',
    defining: true,

    addAttributes() {
        return tagAttribute;
    },

    parseHTML() {
        return CONTAINER_TAGS.map(tag => ({
            tag,
            priority: FALLBACK_PRIORITY,
            getAttrs: element => (hasBlockContent(element) ? null : false),
        }));
    },

    renderHTML({ node, HTMLAttributes }) {
        return [node.attrs.tag, HTMLAttributes, 0];
    },

    addNodeView() {
        return createContainerView;
    },
});

export const GenericTextblock = Node.create({
    name: 'genericTextblock',
    group: 'block',
    content: 'inline*',
    defining: true,

    addAttributes() {
        return tagAttribute;
    },

    parseHTML() {
        return CONTAINER_TAGS.map(tag => ({
            tag,
            priority: FALLBACK_PRIORITY,
            getAttrs: element => (hasBlockContent(element) ? false : null),
        }));
    },

    renderHTML({ node, HTMLAttributes }) {
        return [node.attrs.tag, HTMLAttributes, 0];
    },

    addNodeView() {
        return createContainerView;
    },
});

const withoutEventHandlers = element => {
    const clone = element.cloneNode(true);

    for (const descendant of [clone, ...clone.querySelectorAll('*')]) {
        for (const { name } of [...descendant.attributes]) {
            if (isEventHandlerAttribute(name)) {
                descendant.removeAttribute(name);
            }
        }
    }

    return clone;
};

const htmlAttribute = {
    html: {
        default: '',
        rendered: false,
        parseHTML: element => withoutEventHandlers(element).outerHTML,
    },
};

const renderRawHtml = ({ node }) => {
    const template = document.createElement('template');
    template.innerHTML = node.attrs.html;

    return template.content.firstChild;
};

const createRawHtmlView =
    tagName =>
    ({ node }) => {
        const dom = document.createElement(tagName);
        dom.className = 'wysiwyg-raw-html';
        dom.contentEditable = 'false';
        dom.title = Translator.trans('Embedded HTML, kept unchanged');
        dom.textContent = `<${node.attrs.html.match(/^<([a-z0-9-]+)/i)?.[1] ?? '?'}>`;

        return { dom };
    };

export const RawHtmlBlock = Node.create({
    name: 'rawHtmlBlock',
    group: 'block',
    atom: true,
    selectable: true,

    addAttributes() {
        return htmlAttribute;
    },

    parseHTML() {
        return RAW_HTML_TAGS.map(tag => ({ tag, priority: FALLBACK_PRIORITY }));
    },

    renderHTML: renderRawHtml,

    addNodeView() {
        return createRawHtmlView('div');
    },
});

export const RawHtmlInline = Node.create({
    name: 'rawHtmlInline',
    group: 'inline',
    inline: true,
    atom: true,
    selectable: true,

    addAttributes() {
        return htmlAttribute;
    },

    parseHTML() {
        return RAW_HTML_TAGS.map(tag => ({ tag, priority: FALLBACK_PRIORITY + 1, context: TEXTBLOCK_CONTEXT }));
    },

    renderHTML: renderRawHtml,

    addNodeView() {
        return createRawHtmlView('span');
    },
});

export const GenericInline = Mark.create({
    name: 'genericInline',
    excludes: '',

    addAttributes() {
        return {
            tag: {
                default: 'span',
                rendered: false,
                parseHTML: element => element.localName,
            },
        };
    },

    parseHTML() {
        return INLINE_TAGS.map(tag => ({ tag, priority: FALLBACK_PRIORITY }));
    },

    renderHTML({ mark, HTMLAttributes }) {
        return [mark.attrs.tag, HTMLAttributes, 0];
    },
});
