const IMAGE_TYPES = ['image', 'figure'];

export const getImageAttributesKey = node => (node.type.name === 'figure' ? 'imageAttributes' : 'htmlAttributes');

export const getSelectedImage = state => {
    const { selection } = state;

    if (!IMAGE_TYPES.includes(selection.node?.type.name)) {
        return null;
    }

    return { node: selection.node, pos: selection.from };
};

export const getImageContext = state => {
    const image = getSelectedImage(state);

    if (image !== null) {
        return image;
    }

    const { $from, $to } = state.selection;

    if ($from.parent.type.name !== 'figure' || $to.parent !== $from.parent) {
        return null;
    }

    return { node: $from.parent, pos: $from.before() };
};

export const getClasses = attributes => (attributes?.class ?? '').split(/\s+/).filter(className => className !== '');

const NEAREST_ANCESTOR_ELEMENTS = ['bulletList', 'orderedList', 'table'];

export const getStyleTargets = (state, element) => {
    const image = getSelectedImage(state);

    if (element === 'image') {
        return image === null ? [] : [image];
    }

    if (image !== null || element === 'text') {
        return [];
    }

    const { $from, from, to } = state.selection;

    if (NEAREST_ANCESTOR_ELEMENTS.includes(element)) {
        for (let depth = $from.depth; depth > 0; depth--) {
            if ($from.node(depth).type.name === element) {
                return [{ node: $from.node(depth), pos: $from.before(depth) }];
            }
        }

        return [];
    }

    const targets = [];
    state.doc.nodesBetween(from, to, (node, pos) => {
        if (node.type.name === element) {
            targets.push({ node, pos });
        }
    });

    return targets;
};

export const isSpanMark = mark => mark.type.name === 'genericInline' && mark.attrs.tag === 'span';

export const hasSpanClass = (mark, className) =>
    isSpanMark(mark) && getClasses(mark.attrs.htmlAttributes).includes(className);

export const isTextClassActive = (state, className) => {
    const { from, to, empty } = state.selection;
    let hasText = false;
    let isActive = true;

    if (empty || getSelectedImage(state) !== null) {
        return false;
    }

    state.doc.nodesBetween(from, to, node => {
        if (node.isText) {
            hasText = true;
            isActive = isActive && node.marks.some(mark => hasSpanClass(mark, className));
        }
    });

    return hasText && isActive;
};

export const isStyleApplicable = (state, element) =>
    element === 'text'
        ? !state.selection.empty && getSelectedImage(state) === null
        : getStyleTargets(state, element).length > 0;

export const hasStyleClass = (state, element, className) => {
    if (element === 'text') {
        return isTextClassActive(state, className);
    }

    const targets = getStyleTargets(state, element);

    return (
        targets.length > 0 &&
        targets.every(({ node }) => getClasses(node.attrs[getImageAttributesKey(node)]).includes(className))
    );
};
