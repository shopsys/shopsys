import { Extension, getMarkRange, Node } from '@tiptap/core';
import Bold from '@tiptap/extension-bold';
import Image from '@tiptap/extension-image';
import Italic from '@tiptap/extension-italic';
import Link from '@tiptap/extension-link';
import { ListItem } from '@tiptap/extension-list';
import Strike from '@tiptap/extension-strike';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import { TableKit } from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { Fragment } from '@tiptap/pm/model';
import { NodeSelection, TextSelection } from '@tiptap/pm/state';
import StarterKit from '@tiptap/starter-kit';
import { ArrowRightMarkExit, ClearFormatting, ImageClickSelection, SelectionHighlight } from './behaviour';
import {
    collectUnmodelledAttributes,
    GenericBlock,
    GenericInline,
    GenericTextblock,
    getStylePropertyName,
    PreservedAttributes,
    RawHtmlBlock,
    RawHtmlInline,
    splitStyle,
} from './preservation';
import { getWysiwygExtensions } from './registry';
import {
    getClasses,
    getImageAttributesKey,
    getSelectedImage,
    getStyleTargets,
    hasSpanClass,
    hasStyleClass,
    isSpanMark,
    isStyleApplicable,
    isTextClassActive,
} from './styles';

const RESIZABLE_IMAGE_PATTERN = /\/content(?:-test)?\/wysiwyg\/[^?#]+\.(?:jpe?g|png|gif|webp)(?:[?#]|$)/i;

const IMAGE_ATTRIBUTE_NAMES = ['src', 'alt', 'title', 'width', 'height', 'srcset', 'sizes'];

const LINK_MARK_ATTRIBUTE_NAMES = ['rel', 'class', 'title'];

export const isResizableImageSource = src => RESIZABLE_IMAGE_PATTERN.test(src);

export const getMaxImageWidth = allowedSizes => (allowedSizes.length > 0 ? Math.max(...allowedSizes) : Infinity);

export const getDefaultImageWidth = (src, { naturalWidth = null, defaultWidth, allowedSizes = [] }) =>
    isResizableImageSource(src)
        ? Math.min(defaultWidth, naturalWidth > 0 ? naturalWidth : Infinity, getMaxImageWidth(allowedSizes))
        : null;

export const getImageSourceForWidth = (src, width) => {
    if (!isResizableImageSource(src)) {
        return src;
    }

    const hashIndex = src.indexOf('#');
    const hash = hashIndex === -1 ? '' : src.slice(hashIndex);
    const withoutHash = hashIndex === -1 ? src : src.slice(0, hashIndex);
    const queryIndex = withoutHash.indexOf('?');
    const path = queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex);
    const query = queryIndex === -1 ? '' : withoutHash.slice(queryIndex + 1);
    const keptSegments = (query === '' ? [] : query.split('&')).filter(segment => segment.split('=')[0] !== 'width');

    if (width !== null) {
        keptSegments.push(`width=${width}`);
    }

    return `${path}${keptSegments.length === 0 ? '' : `?${keptSegments.join('&')}`}${hash}`;
};

const getResponsiveImageAttributes = (src, width, naturalWidth, allowedSizes) => {
    if (!isResizableImageSource(src) || width === null || !(naturalWidth > 0)) {
        return { srcset: null, sizes: null };
    }

    const limit = Math.min(2 * width, naturalWidth);
    const widths = [];

    for (const size of [...allowedSizes].sort((first, second) => first - second)) {
        if (size < width / 4) {
            continue;
        }

        widths.push(Math.min(size, naturalWidth));

        if (size >= limit) {
            break;
        }
    }

    if (widths.length === 0) {
        return { srcset: null, sizes: null };
    }

    return {
        srcset: [...new Set(widths)]
            .map(candidateWidth => `${getImageSourceForWidth(src, candidateWidth)} ${candidateWidth}w`)
            .join(', '),
        sizes: `(max-width: ${width}px) 100vw, ${width}px`,
    };
};

const SIZE_STYLE_PROPERTIES = ['width', 'height'];

const removeSizeFromStyle = htmlAttributes => {
    if (!htmlAttributes?.style) {
        return htmlAttributes;
    }

    const { style, ...otherAttributes } = htmlAttributes;
    const declarations = splitStyle(style).filter(
        declaration => !SIZE_STYLE_PROPERTIES.includes(getStylePropertyName(declaration)),
    );
    const result = declarations.length > 0 ? { ...otherAttributes, style: declarations.join('; ') } : otherAttributes;

    return Object.keys(result).length > 0 ? result : null;
};

const toWidth = value => (value === null || value === undefined || value === '' ? null : Number(value));

const toAllowedWidth = (value, allowedSizes) => {
    const width = toWidth(value);

    return width === null ? null : Math.min(width, getMaxImageWidth(allowedSizes));
};

const resolveImageAttributes = (node, attributes, { naturalWidth = null, allowedSizes = [] }) => {
    const current = node.attrs;
    const resolved = { ...attributes };
    const src = attributes.src ?? current.src;
    const width = 'width' in attributes ? toAllowedWidth(attributes.width, allowedSizes) : toWidth(current.width);
    const isWidthChanged = 'width' in attributes && width !== toWidth(current.width);

    if ('width' in attributes) {
        resolved.width = width;
    }

    if (isWidthChanged) {
        resolved.height = null;
    }

    if ('width' in attributes) {
        const key = getImageAttributesKey(node);
        resolved[key] = removeSizeFromStyle(current[key]);
    }

    if (isWidthChanged || src !== current.src) {
        resolved.src = getImageSourceForWidth(src, width);
        Object.assign(resolved, getResponsiveImageAttributes(resolved.src, width, naturalWidth, allowedSizes));
    }

    return resolved;
};

const withoutNullValues = attributes =>
    Object.fromEntries(Object.entries(attributes).filter(([, value]) => value !== null && value !== undefined));

const toAttributesOrNull = attributes => (Object.keys(attributes).length > 0 ? attributes : null);

const linkMarkToFigureAttributes = mark => {
    if (mark === undefined) {
        return { href: null, target: null, linkAttributes: null };
    }

    const { href, target, htmlAttributes, ...markAttributes } = mark.attrs;

    return {
        href,
        target,
        linkAttributes: toAttributesOrNull({ ...withoutNullValues(markAttributes), ...(htmlAttributes ?? {}) }),
    };
};

export const LINK_HTML_ATTRIBUTES = { tabindex: '0' };

const figureToLinkMarkAttributes = attributes => {
    const otherAttributes = { ...(attributes.linkAttributes ?? {}) };
    const markAttributes = {};

    for (const name of LINK_MARK_ATTRIBUTE_NAMES) {
        markAttributes[name] = otherAttributes[name] ?? null;
        delete otherAttributes[name];
    }

    return {
        href: attributes.href,
        target: attributes.target,
        ...markAttributes,
        htmlAttributes: toAttributesOrNull(otherAttributes),
    };
};

const pickImageAttributes = attributes =>
    Object.fromEntries(IMAGE_ATTRIBUTE_NAMES.map(name => [name, attributes[name]]));

const isWhitespace = node => node.nodeType === window.Node.TEXT_NODE && node.textContent.trim() === '';

const isImageElement = element => element.localName === 'img' && element.hasAttribute('src');

const getLinkedImage = element => {
    const children = [...element.childNodes].filter(child => !isWhitespace(child));

    return element.localName === 'a' &&
        element.hasAttribute('href') &&
        children.length === 1 &&
        children[0].nodeType === window.Node.ELEMENT_NODE &&
        isImageElement(children[0])
        ? children[0]
        : null;
};

const getFigureParts = element => {
    const parts = { image: null, link: null, caption: null };

    for (const child of element.childNodes) {
        if (isWhitespace(child)) {
            continue;
        }

        if (child.nodeType !== window.Node.ELEMENT_NODE) {
            return null;
        }

        if (parts.image === null && isImageElement(child)) {
            parts.image = child;
        } else if (parts.image === null && getLinkedImage(child) !== null) {
            parts.link = child;
            parts.image = getLinkedImage(child);
        } else if (parts.image !== null && parts.caption === null && child.localName === 'figcaption') {
            parts.caption = child;
        } else {
            return null;
        }
    }

    return parts.image === null ? null : parts;
};

const fromFigureImage = name => ({
    default: null,
    rendered: false,
    parseHTML: element => getFigureParts(element)?.image.getAttribute(name) ?? null,
});

const parseImageFloat = element => (['left', 'right'].includes(element.style.float) ? element.style.float : null);

const renderFloat = attributes => (attributes.float === null ? {} : { style: `float: ${attributes.float}` });

const getFigureImageHtmlAttributes = attributes => ({
    ...withoutNullValues(pickImageAttributes(attributes)),
    ...(attributes.imageAttributes ?? {}),
});

const getFigureLinkHtmlAttributes = attributes => ({
    href: attributes.href,
    ...withoutNullValues({ target: attributes.target }),
    ...(attributes.linkAttributes ?? {}),
});

const setElementAttributes = (element, attributes) => {
    for (const [name, value] of Object.entries(attributes)) {
        if (name !== 'contenteditable' && value !== null && value !== undefined) {
            element.setAttribute(name, value);
        }
    }
};

const Figure = Node.create({
    name: 'figure',
    group: 'block',
    content: 'inline*',
    isolating: true,

    addAttributes() {
        return {
            ...Object.fromEntries(IMAGE_ATTRIBUTE_NAMES.map(name => [name, fromFigureImage(name)])),
            float: {
                default: null,
                parseHTML: parseImageFloat,
                renderHTML: renderFloat,
            },
            imageAttributes: {
                default: null,
                rendered: false,
                parseHTML: element =>
                    collectUnmodelledAttributes(getFigureParts(element).image, 'figureImage', IMAGE_ATTRIBUTE_NAMES),
            },
            href: {
                default: null,
                rendered: false,
                parseHTML: element => getFigureParts(element).link?.getAttribute('href') ?? null,
            },
            target: {
                default: null,
                rendered: false,
                parseHTML: element => getFigureParts(element).link?.getAttribute('target') ?? null,
            },
            linkAttributes: {
                default: null,
                rendered: false,
                parseHTML: element => {
                    const { link } = getFigureParts(element);

                    return link === null ? null : collectUnmodelledAttributes(link, 'figureLink', ['href', 'target']);
                },
            },
        };
    },

    parseHTML() {
        return [
            {
                tag: 'figure',
                getAttrs: element => (getFigureParts(element) === null ? false : null),
                contentElement: element =>
                    getFigureParts(element).caption ?? element.ownerDocument.createElement('figcaption'),
            },
        ];
    },

    renderHTML({ node, HTMLAttributes }) {
        const image = ['img', getFigureImageHtmlAttributes(node.attrs)];
        const content = node.attrs.href === null ? image : ['a', getFigureLinkHtmlAttributes(node.attrs), image];

        if (node.content.size === 0) {
            return ['figure', HTMLAttributes, content];
        }

        return ['figure', HTMLAttributes, content, ['figcaption', 0]];
    },

    addNodeView() {
        return ({ node, HTMLAttributes }) => {
            const dom = document.createElement('figure');
            setElementAttributes(dom, HTMLAttributes);

            const image = document.createElement('img');
            setElementAttributes(image, getFigureImageHtmlAttributes(node.attrs));
            image.draggable = false;

            const caption = document.createElement('figcaption');

            if (node.attrs.href === null) {
                dom.append(image, caption);
            } else {
                const link = document.createElement('a');
                setElementAttributes(link, getFigureLinkHtmlAttributes(node.attrs));
                link.append(image);
                dom.append(link, caption);
            }

            return {
                dom,
                contentDOM: caption,
                ignoreMutation: mutation => !caption.contains(mutation.target),
            };
        };
    },

    addKeyboardShortcuts() {
        const isInEmptyCaption = ({ selection }) =>
            selection instanceof TextSelection &&
            selection.empty &&
            selection.$from.parent.type.name === this.name &&
            selection.$from.parent.content.size === 0;

        return {
            Backspace: ({ editor }) => isInEmptyCaption(editor.state),
            Delete: ({ editor }) => isInEmptyCaption(editor.state),
            Enter: ({ editor }) => {
                const { $from } = editor.state.selection;

                if (!(editor.state.selection instanceof TextSelection) || $from.parent.type.name !== this.name) {
                    return false;
                }

                const after = $from.after();

                return editor
                    .chain()
                    .insertContentAt(after, { type: 'paragraph' })
                    .setTextSelection(after + 1)
                    .run();
            },
        };
    },
});

const TEXT_ALIGNMENTS = ['left', 'center', 'right', 'justify'];

const getTextAlignFromStyle = htmlAttributes => {
    const declaration = splitStyle(htmlAttributes?.style ?? '').find(
        styleDeclaration => getStylePropertyName(styleDeclaration) === 'text-align',
    );
    const value = declaration
        ?.slice(declaration.indexOf(':') + 1)
        .trim()
        .toLowerCase();

    return TEXT_ALIGNMENTS.includes(value) ? value : null;
};

const convertImageToFigure = (tr, schema, { node, pos }) => {
    const $pos = tr.doc.resolve(pos);
    const parent = $pos.parent;
    const figure = schema.nodes.figure.create({
        ...pickImageAttributes(node.attrs),
        htmlAttributes: parent.attrs.textAlign ? { style: `text-align: ${parent.attrs.textAlign}` } : null,
        float: node.attrs.float,
        imageAttributes: node.attrs.htmlAttributes,
        ...linkMarkToFigureAttributes(node.marks.find(mark => mark.type.name === 'link')),
    });
    const before = parent.content.cut(0, $pos.parentOffset);
    const after = parent.content.cut($pos.parentOffset + node.nodeSize);
    const blocks = [
        ...(before.size > 0 ? [parent.copy(before)] : []),
        figure,
        ...(after.size > 0 ? [parent.copy(after)] : []),
    ];
    const index = $pos.index(-1);

    if (!$pos.node(-1).canReplace(index, index + 1, Fragment.from(blocks))) {
        return false;
    }

    const start = $pos.before();
    tr.setMeta('preventClearDocument', true);
    tr.replaceWith(start, $pos.after(), blocks);
    const figurePosition = start + (before.size > 0 ? blocks[0].nodeSize : 0);
    tr.setSelection(TextSelection.create(tr.doc, figurePosition + 1));

    return true;
};

const convertFigureToImage = (tr, schema, { node, pos }) => {
    const marks = node.attrs.href === null ? [] : [schema.marks.link.create(figureToLinkMarkAttributes(node.attrs))];
    const image = schema.nodes.image.create(
        { ...pickImageAttributes(node.attrs), float: node.attrs.float, htmlAttributes: node.attrs.imageAttributes },
        null,
        marks,
    );
    tr.replaceWith(
        pos,
        pos + node.nodeSize,
        schema.nodes.paragraph.create({ textAlign: getTextAlignFromStyle(node.attrs.htmlAttributes) }, image),
    );
    tr.setSelection(NodeSelection.create(tr.doc, pos + 1));

    return true;
};

const withClass = (attributes, className, isEnabled) => {
    const classes = getClasses(attributes).filter(existingClass => existingClass !== className);

    if (isEnabled) {
        classes.push(className);
    }

    const { class: _class, ...otherAttributes } = attributes ?? {};

    return toAttributesOrNull(classes.length > 0 ? { ...otherAttributes, class: classes.join(' ') } : otherAttributes);
};

const findSpanCoveringSelection = state => {
    const { from, to } = state.selection;
    const $from = state.doc.resolve(from);
    const marks = $from.parent.childAfter($from.parentOffset).node?.marks ?? [];

    return marks.find(mark => {
        if (!isSpanMark(mark)) {
            return false;
        }

        const range = getMarkRange($from, mark.type, mark.attrs);

        return range !== undefined && range.from === from && range.to === to;
    });
};

const toggleTextClass = (state, tr, className) => {
    const { from, to } = state.selection;
    const type = state.schema.marks.genericInline;

    if (isTextClassActive(state, className)) {
        state.doc.nodesBetween(from, to, (node, pos) => {
            if (!node.isText) {
                return;
            }

            const start = Math.max(pos, from);
            const end = Math.min(pos + node.nodeSize, to);

            for (const mark of node.marks.filter(nodeMark => hasSpanClass(nodeMark, className))) {
                const htmlAttributes = withClass(mark.attrs.htmlAttributes, className, false);
                tr.removeMark(start, end, mark);

                if (htmlAttributes !== null) {
                    tr.addMark(start, end, type.create({ ...mark.attrs, htmlAttributes }));
                }
            }
        });

        return;
    }

    const coveringSpan = findSpanCoveringSelection(state);

    if (coveringSpan === undefined) {
        tr.addMark(from, to, type.create({ tag: 'span', htmlAttributes: { class: className } }));

        return;
    }

    tr.removeMark(from, to, coveringSpan);
    tr.addMark(
        from,
        to,
        type.create({
            ...coveringSpan.attrs,
            htmlAttributes: withClass(coveringSpan.attrs.htmlAttributes, className, true),
        }),
    );
};

const ImageCommands = Extension.create({
    name: 'imageCommands',

    addCommands() {
        return {
            insertImage:
                (attributes, options = {}) =>
                ({ tr, state, dispatch }) => {
                    const type = state.schema.nodes.image;

                    if (dispatch) {
                        tr.replaceSelectionWith(
                            type.create(resolveImageAttributes(type.create(), attributes, options)),
                            false,
                        );
                    }

                    return true;
                },
            setImageAttributes:
                (attributes, options = {}) =>
                ({ tr, dispatch }) => {
                    const image = getSelectedImage(tr);

                    if (image === null) {
                        return false;
                    }

                    if (dispatch) {
                        for (const [name, value] of Object.entries(
                            resolveImageAttributes(image.node, attributes, options),
                        )) {
                            tr.setNodeAttribute(image.pos, name, value);
                        }
                    }

                    return true;
                },
            setImageLink:
                attributes =>
                ({ tr, state, dispatch }) => {
                    const image = getSelectedImage(tr);

                    if (image === null) {
                        return false;
                    }

                    if (!dispatch) {
                        return true;
                    }

                    if (image.node.type.name === 'figure') {
                        tr.setNodeAttribute(image.pos, 'href', attributes?.href ?? null);
                        tr.setNodeAttribute(image.pos, 'target', attributes?.target ?? null);

                        tr.setNodeAttribute(
                            image.pos,
                            'linkAttributes',
                            attributes === null
                                ? null
                                : { ...(image.node.attrs.linkAttributes ?? {}), ...LINK_HTML_ATTRIBUTES },
                        );

                        return true;
                    }

                    const linkType = state.schema.marks.link;
                    const currentLink = image.node.marks.find(mark => mark.type === linkType);
                    tr.removeMark(image.pos, image.pos + image.node.nodeSize, linkType);

                    if (attributes !== null) {
                        tr.addMark(
                            image.pos,
                            image.pos + image.node.nodeSize,
                            linkType.create({
                                ...(currentLink?.attrs ?? {}),
                                ...attributes,
                                htmlAttributes: {
                                    ...(currentLink?.attrs.htmlAttributes ?? {}),
                                    ...LINK_HTML_ATTRIBUTES,
                                },
                            }),
                        );
                    }

                    return true;
                },
            setImageCaption:
                isEnabled =>
                ({ tr, state, dispatch }) => {
                    const image = getSelectedImage(tr);

                    if (image === null || (image.node.type.name === 'figure') === isEnabled) {
                        return false;
                    }

                    if (isEnabled && tr.doc.resolve(image.pos).parent.type.name === 'figure') {
                        return false;
                    }

                    if (!dispatch) {
                        return true;
                    }

                    return isEnabled
                        ? convertImageToFigure(tr, state.schema, image)
                        : convertFigureToImage(tr, state.schema, image);
                },
            toggleStyleClass:
                (element, className) =>
                ({ tr, state, dispatch }) => {
                    if (!isStyleApplicable(state, element)) {
                        return false;
                    }

                    if (!dispatch) {
                        return true;
                    }

                    if (element === 'text') {
                        toggleTextClass(state, tr, className);

                        return true;
                    }

                    const isEnabled = !hasStyleClass(state, element, className);

                    for (const { node, pos } of getStyleTargets(state, element)) {
                        const key = getImageAttributesKey(node);
                        tr.setNodeAttribute(pos, key, withClass(node.attrs[key], className, isEnabled));
                    }

                    return true;
                },
        };
    },
});

const withTagRulesOnly = extension =>
    extension.extend({
        parseHTML() {
            return this.parent().filter(rule => rule.tag !== undefined);
        },
    });

const ResponsiveImage = Image.extend({
    addAttributes() {
        return {
            ...this.parent?.(),
            float: {
                default: null,
                parseHTML: parseImageFloat,
                renderHTML: renderFloat,
            },
            srcset: {
                default: null,
            },
            sizes: {
                default: null,
            },
        };
    },
});

export const createExtensions = () => [
    StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        trailingNode: false,
        bold: false,
        italic: false,
        underline: false,
        strike: false,
        link: false,
        listItem: false,
    }),
    withTagRulesOnly(Bold),
    withTagRulesOnly(Italic),
    withTagRulesOnly(Underline),
    withTagRulesOnly(Strike),
    Link.extend({ clearable: false, exitable: false }).configure({
        openOnClick: false,
        HTMLAttributes: { target: null, rel: null, class: null },
    }),
    ListItem.extend({ content: 'block+' }),
    TableKit.configure({ table: { resizable: false } }),
    ResponsiveImage.configure({ inline: true, allowBase64: true }),
    Figure,
    ImageCommands,
    TextAlign.configure({ types: ['heading', 'paragraph'], defaultAlignment: null }),
    Subscript,
    Superscript,
    GenericBlock,
    GenericTextblock,
    RawHtmlBlock,
    RawHtmlInline,
    GenericInline,
    PreservedAttributes,
    ClearFormatting,
    ArrowRightMarkExit,
    ImageClickSelection,
    SelectionHighlight,
    ...getWysiwygExtensions(),
];
