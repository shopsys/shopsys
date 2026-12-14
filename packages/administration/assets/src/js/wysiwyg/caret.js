const WHITESPACE = /\s/;

const getCaretPoint = (content, x, y) => {
    const shadowRoot = content.getRootNode();

    if (typeof document.caretPositionFromPoint === 'function') {
        const position = document.caretPositionFromPoint(x, y, { shadowRoots: [shadowRoot] });

        return position === null ? null : { node: position.offsetNode, offset: position.offset };
    }

    const range = document.caretRangeFromPoint?.(x, y);

    return range ? { node: range.startContainer, offset: range.startOffset } : null;
};

export const getClickedTextPosition = (content, x, y) => {
    const point = getCaretPoint(content, x, y);

    if (point === null || !content.contains(point.node)) {
        return null;
    }

    const range = document.createRange();
    range.setStart(content, 0);
    range.setEnd(point.node, point.offset);
    const textBefore = range.toString();

    return {
        characterCount: textBefore.replace(/\s+/g, '').length,
        isAfterWhitespace: WHITESPACE.test(textBefore.slice(-1)),
    };
};

export const findDocumentPosition = (doc, { characterCount, isAfterWhitespace }) => {
    let remaining = characterCount;
    let found = null;

    doc.descendants((node, position) => {
        if (found !== null) {
            return false;
        }

        if (!node.isText) {
            return true;
        }

        let index = 0;

        for (; index < node.text.length && remaining > 0; index++) {
            if (!WHITESPACE.test(node.text[index])) {
                remaining -= 1;
            }
        }

        if (remaining > 0) {
            return false;
        }

        while (isAfterWhitespace && index < node.text.length && WHITESPACE.test(node.text[index])) {
            index += 1;
        }

        found = position + index;

        return false;
    });

    return found;
};
