import { Extension } from '@tiptap/core';
import { Selection } from '@tiptap/extensions';
import { NodeSelection, Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { liftTarget } from '@tiptap/pm/transform';

const MAX_BLOCKQUOTE_LIFTS = 20;

const findBlockquoteRangeInSelection = tr => {
    const { from, to } = tr.selection;
    let range = null;

    tr.doc.nodesBetween(from, to, (node, position) => {
        if (range !== null) {
            return false;
        }

        if (node.type.name !== 'blockquote') {
            return true;
        }

        const $start = tr.doc.resolve(Math.max(from, position + 1));
        const $end = tr.doc.resolve(Math.min(to, position + node.nodeSize - 1));
        const candidate = $start.blockRange($end, parent => parent.type.name === 'blockquote');

        if (candidate !== null && liftTarget(candidate) !== null) {
            range = candidate;
        }

        return range === null;
    });

    return range;
};

export const ClearFormatting = Extension.create({
    name: 'clearFormatting',

    addCommands() {
        return {
            clearFormatting:
                () =>
                ({ state, tr, commands, editor, dispatch }) => {
                    if (!dispatch) {
                        return true;
                    }

                    const marksAtCaret = state.storedMarks ?? state.selection.$from.marks();

                    commands.unsetAllMarks();
                    commands.unsetTextAlign();

                    const paragraphType = state.schema.nodes.paragraph;
                    tr.doc.nodesBetween(tr.selection.from, tr.selection.to, (node, position) => {
                        if (node.type.name === 'heading') {
                            const attributes = Object.fromEntries(
                                Object.entries(node.attrs).filter(([name]) => name !== 'level'),
                            );
                            tr.setNodeMarkup(position, paragraphType, attributes);
                        }
                    });

                    for (let lift = 0; lift < MAX_BLOCKQUOTE_LIFTS; lift++) {
                        const range = findBlockquoteRangeInSelection(tr);

                        if (range === null) {
                            break;
                        }

                        tr.lift(range, liftTarget(range));
                    }

                    if (tr.selection.empty) {
                        const { nonClearableMarks } = editor.extensionManager;
                        tr.setStoredMarks(marksAtCaret.filter(mark => nonClearableMarks.includes(mark.type.name)));
                    }

                    return true;
                },
        };
    },
});

export const ArrowRightMarkExit = Extension.create({
    name: 'arrowRightMarkExit',
    priority: 1001,

    addKeyboardShortcuts() {
        return {
            ArrowRight: ({ editor }) => {
                const { state, view } = editor;
                const { selection } = state;

                if (!selection.empty) {
                    if (!(selection instanceof TextSelection)) {
                        return false;
                    }

                    const { $to } = selection;
                    const marksBefore = $to.nodeBefore?.marks ?? [];
                    const marksAfter = $to.nodeAfter?.marks ?? [];
                    const continuingMarks = marksBefore.filter(mark => mark.isInSet(marksAfter));

                    if (continuingMarks.length === marksBefore.length) {
                        return false;
                    }

                    view.dispatch(
                        state.tr.setSelection(TextSelection.create(state.doc, $to.pos)).setStoredMarks(continuingMarks),
                    );

                    return true;
                }

                const currentMarks = state.storedMarks ?? selection.$from.marks();
                const marksAfter = selection.$from.nodeAfter?.marks ?? [];
                const continuingMarks = currentMarks.filter(mark => mark.isInSet(marksAfter));

                if (continuingMarks.length === currentMarks.length) {
                    return false;
                }

                view.dispatch(state.tr.setStoredMarks(continuingMarks));

                return true;
            },
        };
    },
});

export const EnterLineBreak = Extension.create({
    name: 'enterLineBreak',
    priority: 1001,

    addKeyboardShortcuts() {
        return {
            Enter: ({ editor }) => editor.commands.setHardBreak(),
        };
    },
});

export const ImageClickSelection = Extension.create({
    name: 'imageClickSelection',

    addProseMirrorPlugins() {
        return [
            new Plugin({
                key: new PluginKey('imageClickSelection'),
                props: {
                    handleDOMEvents: {
                        mousedown: (view, event) => {
                            if (event.button !== 0) {
                                return false;
                            }

                            const position = view.posAtCoords({ left: event.clientX, top: event.clientY });

                            if (position === null || position.inside < 0) {
                                return false;
                            }

                            const typeName = view.state.doc.nodeAt(position.inside)?.type.name;
                            const isImageClick =
                                typeName === 'image' ||
                                (typeName === 'figure' && event.target.closest?.('figcaption') === null);

                            if (!isImageClick) {
                                return false;
                            }

                            event.preventDefault();
                            view.dispatch(
                                view.state.tr.setSelection(NodeSelection.create(view.state.doc, position.inside)),
                            );
                            view.focus();

                            return true;
                        },
                    },
                },
            }),
        ];
    },
});

export const SelectionHighlight = Selection.configure({ className: 'wysiwyg-selection' });
