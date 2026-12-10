import { Editor } from '@tiptap/core';
import { DOMSerializer } from '@tiptap/pm/model';
import { EnterLineBreak } from './behaviour';
import { createExtensions } from './extensions';
import { RAW_HTML_TAGS } from './preservation';

export const createEditor = (element, html, { inline = false } = {}) =>
    new Editor({
        element,
        content: html,
        injectCSS: false,
        extensions: inline ? [...createExtensions(), EnterLineBreak] : createExtensions(),
    });

const LIST_TAGS = ['ul', 'ol'];

const RAW_HTML_SELECTOR = RAW_HTML_TAGS.join(',');

const isLonePlainParagraph = paragraph => {
    if (paragraph.attributes.length > 0 || paragraph.closest(RAW_HTML_SELECTOR) !== null) {
        return false;
    }

    const parent = paragraph.parentElement;

    if (parent.localName === 'li') {
        return [...parent.children].slice(1).every(child => LIST_TAGS.includes(child.localName));
    }

    return parent.children.length === 1;
};

const TIGHT_PARAGRAPH_SELECTOR = 'li > p:first-child, td > p:only-child, th > p:only-child';

export const isTightParagraph = element => element.matches(TIGHT_PARAGRAPH_SELECTOR) && isLonePlainParagraph(element);

const serializeTight = editor => {
    const htmlDocument = document.implementation.createHTMLDocument();
    const container = htmlDocument.createElement('div');
    container.append(
        DOMSerializer.fromSchema(editor.schema).serializeFragment(editor.state.doc.content, {
            document: htmlDocument,
        }),
    );

    for (const paragraph of container.querySelectorAll(TIGHT_PARAGRAPH_SELECTOR)) {
        if (isLonePlainParagraph(paragraph)) {
            paragraph.replaceWith(...paragraph.childNodes);
        }
    }

    return container;
};

export const getTightHtml = editor => serializeTight(editor).innerHTML;

const isPlainParagraph = node =>
    node.type.name === 'paragraph' && Object.values(node.attrs).every(value => value === null);

const isEmptyDocument = doc => doc.children.every(node => isPlainParagraph(node) && node.childCount === 0);

export const getOutput = (editor, { inline = false } = {}) => {
    if (isEmptyDocument(editor.state.doc)) {
        return '';
    }

    const container = serializeTight(editor);
    const { doc } = editor.state;

    if (inline && doc.childCount === 1 && isPlainParagraph(doc.firstChild)) {
        return container.firstElementChild.innerHTML;
    }

    return container.innerHTML;
};
