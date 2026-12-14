import Translator from 'bazinga-translator';
import IconAlignCenter from 'icons/tabler/align-center.svg?raw';
import IconAlignJustified from 'icons/tabler/align-justified.svg?raw';
import IconAlignLeft from 'icons/tabler/align-left.svg?raw';
import IconAlignRight from 'icons/tabler/align-right.svg?raw';
import IconBold from 'icons/tabler/bold.svg?raw';
import IconClearFormatting from 'icons/tabler/clear-formatting.svg?raw';
import IconCode from 'icons/tabler/code.svg?raw';
import IconColumnInsertRight from 'icons/tabler/column-insert-right.svg?raw';
import IconColumnRemove from 'icons/tabler/column-remove.svg?raw';
import IconItalic from 'icons/tabler/italic.svg?raw';
import IconLink from 'icons/tabler/link.svg?raw';
import IconList from 'icons/tabler/list.svg?raw';
import IconListNumbers from 'icons/tabler/list-numbers.svg?raw';
import IconPalette from 'icons/tabler/palette.svg?raw';
import IconPhoto from 'icons/tabler/photo.svg?raw';
import IconRowInsertBottom from 'icons/tabler/row-insert-bottom.svg?raw';
import IconRowRemove from 'icons/tabler/row-remove.svg?raw';
import IconStrikethrough from 'icons/tabler/strikethrough.svg?raw';
import IconSubscript from 'icons/tabler/subscript.svg?raw';
import IconSuperscript from 'icons/tabler/superscript.svg?raw';
import IconTable from 'icons/tabler/table.svg?raw';
import IconTableOff from 'icons/tabler/table-off.svg?raw';
import IconUnderline from 'icons/tabler/underline.svg?raw';
import { registerWysiwygToolbarItem } from './registry';
import { getSelectedImage, hasStyleClass, isStyleApplicable } from './styles';

const ALIGNABLE_TYPES = ['paragraph', 'heading'];

export const isImageSelected = editor => getSelectedImage(editor.state) !== null;

const isInFigureCaption = editor => editor.state.selection.$from.parent.type.name === 'figure';

const isNotOnImage = editor => !isImageSelected(editor);

const isBlockChangeAllowed = editor => !isImageSelected(editor) && !isInFigureCaption(editor);

const toggleItem = (icon, title, markOrNode, command) => ({
    icon,
    title,
    run: editor => editor.chain().focus()[command]().run(),
    isActive: editor => editor.isActive(markOrNode),
    isEnabled: isNotOnImage,
});

const tableItem = (icon, title, command) => ({
    icon,
    title,
    run: editor => editor.chain().focus()[command]().run(),
    isEnabled: editor => isNotOnImage(editor) && editor.can()[command](),
});

const getAlignableBlocks = editor => {
    const { from, to } = editor.state.selection;
    const blocks = [];

    editor.state.doc.nodesBetween(from, to, node => {
        if (ALIGNABLE_TYPES.includes(node.type.name)) {
            blocks.push(node);
        }
    });

    return blocks;
};

const isAligned = (editor, alignment) => {
    const blocks = getAlignableBlocks(editor);

    return blocks.length > 0 && blocks.every(node => (node.attrs.textAlign ?? 'left') === alignment);
};

const alignItem = (icon, title, alignment) => ({
    icon,
    title,
    run: editor =>
        alignment === 'left' || isAligned(editor, alignment)
            ? editor.chain().focus().unsetTextAlign().run()
            : editor.chain().focus().setTextAlign(alignment).run(),
    isActive: editor => isAligned(editor, alignment),
    isEnabled: isNotOnImage,
});

const headingOption = level => ({
    label: () => Translator.trans('Heading %level%', { level }),
    isActive: editor => editor.isActive('heading', { level }),
    run: editor => editor.chain().focus().setHeading({ level }).run(),
});

const STYLE_GROUPS = {
    paragraph: () => Translator.trans('Paragraph'),
    heading: () => Translator.trans('Heading'),
    bulletList: () => Translator.trans('Bulleted list'),
    orderedList: () => Translator.trans('Numbered list'),
    table: () => Translator.trans('Table'),
    text: () => Translator.trans('Text'),
};

const getBlockStyles = mode => (mode.styles ?? []).filter(style => style.element !== 'image');

export const getStyleOptions = (editor, mode) =>
    Object.keys(STYLE_GROUPS)
        .map(element => ({
            label: STYLE_GROUPS[element](),
            options: isStyleApplicable(editor.state, element)
                ? getBlockStyles(mode)
                      .filter(style => style.element === element)
                      .map(style => ({
                          label: style.title,
                          isActive: hasStyleClass(editor.state, element, style.class_name),
                          run: () => editor.chain().focus().toggleStyleClass(element, style.class_name).run(),
                      }))
                : [],
        }))
        .filter(group => group.options.length > 0);

registerWysiwygToolbarItem(
    'bold',
    toggleItem(IconBold, () => Translator.trans('Bold'), 'bold', 'toggleBold'),
);
registerWysiwygToolbarItem(
    'italic',
    toggleItem(IconItalic, () => Translator.trans('Italic'), 'italic', 'toggleItalic'),
);
registerWysiwygToolbarItem(
    'underline',
    toggleItem(IconUnderline, () => Translator.trans('Underline'), 'underline', 'toggleUnderline'),
);
registerWysiwygToolbarItem(
    'strike',
    toggleItem(IconStrikethrough, () => Translator.trans('Strikethrough'), 'strike', 'toggleStrike'),
);
registerWysiwygToolbarItem(
    'subscript',
    toggleItem(IconSubscript, () => Translator.trans('Subscript'), 'subscript', 'toggleSubscript'),
);
registerWysiwygToolbarItem(
    'superscript',
    toggleItem(IconSuperscript, () => Translator.trans('Superscript'), 'superscript', 'toggleSuperscript'),
);
registerWysiwygToolbarItem('heading', {
    type: 'select',
    title: () => Translator.trans('Paragraph format'),
    options: [
        {
            label: () => Translator.trans('Paragraph'),
            isActive: editor => editor.isActive('paragraph'),
            run: editor => editor.chain().focus().setParagraph().run(),
        },
        headingOption(2),
        headingOption(3),
        headingOption(4),
    ],
    isEnabled: isBlockChangeAllowed,
});
registerWysiwygToolbarItem('style', {
    type: 'dropdown',
    icon: IconPalette,
    title: () => Translator.trans('Style'),
    isAvailable: mode => getBlockStyles(mode).length > 0,
    getGroups: getStyleOptions,
    isEnabled: isNotOnImage,
});
registerWysiwygToolbarItem(
    'bulletList',
    toggleItem(IconList, () => Translator.trans('Bulleted list'), 'bulletList', 'toggleBulletList'),
);
registerWysiwygToolbarItem(
    'orderedList',
    toggleItem(IconListNumbers, () => Translator.trans('Numbered list'), 'orderedList', 'toggleOrderedList'),
);
registerWysiwygToolbarItem(
    'alignLeft',
    alignItem(IconAlignLeft, () => Translator.trans('Align left'), 'left'),
);
registerWysiwygToolbarItem(
    'alignCenter',
    alignItem(IconAlignCenter, () => Translator.trans('Center'), 'center'),
);
registerWysiwygToolbarItem(
    'alignRight',
    alignItem(IconAlignRight, () => Translator.trans('Align right'), 'right'),
);
registerWysiwygToolbarItem(
    'alignJustify',
    alignItem(IconAlignJustified, () => Translator.trans('Justify'), 'justify'),
);
registerWysiwygToolbarItem('link', {
    icon: IconLink,
    title: () => Translator.trans('Link'),
    run: (_editor, widget) => widget.openLinkForm(),
    isActive: editor => isNotOnImage(editor) && editor.isActive('link'),
    isEnabled: isNotOnImage,
});
registerWysiwygToolbarItem('image', {
    icon: IconPhoto,
    title: () => Translator.trans('Image'),
    run: (_editor, widget) => widget.openImageInsert(),
    isEnabled: isBlockChangeAllowed,
});
registerWysiwygToolbarItem('insertTable', {
    icon: IconTable,
    title: () => Translator.trans('Insert table'),
    run: editor => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    isEnabled: editor =>
        isBlockChangeAllowed(editor) && editor.can().insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
});
registerWysiwygToolbarItem(
    'addRow',
    tableItem(IconRowInsertBottom, () => Translator.trans('Add row'), 'addRowAfter'),
);
registerWysiwygToolbarItem(
    'deleteRow',
    tableItem(IconRowRemove, () => Translator.trans('Delete row'), 'deleteRow'),
);
registerWysiwygToolbarItem(
    'addColumn',
    tableItem(IconColumnInsertRight, () => Translator.trans('Add column'), 'addColumnAfter'),
);
registerWysiwygToolbarItem(
    'deleteColumn',
    tableItem(IconColumnRemove, () => Translator.trans('Delete column'), 'deleteColumn'),
);
registerWysiwygToolbarItem(
    'deleteTable',
    tableItem(IconTableOff, () => Translator.trans('Delete table'), 'deleteTable'),
);
registerWysiwygToolbarItem('clearFormatting', {
    icon: IconClearFormatting,
    title: () => Translator.trans('Clear formatting'),
    run: editor => editor.chain().focus().clearFormatting().run(),
    isEnabled: isNotOnImage,
});
registerWysiwygToolbarItem('source', {
    icon: IconCode,
    title: () => Translator.trans('HTML source'),
    run: (_editor, widget) => widget.toggleSource(),
    isActive: (_editor, widget) => widget.isSourceMode(),
    keepsEnabledInSource: true,
});
