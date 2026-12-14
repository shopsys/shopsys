import { Popper, Tooltip } from '@tabler/core';
import { isAllowedUri } from '@tiptap/extension-link';
import Translator from 'bazinga-translator';
import IconAlt from 'icons/tabler/alt.svg?raw';
import IconArrowsHorizontal from 'icons/tabler/arrows-horizontal.svg?raw';
import IconBan from 'icons/tabler/ban.svg?raw';
import IconFloatLeft from 'icons/tabler/float-left.svg?raw';
import IconFloatRight from 'icons/tabler/float-right.svg?raw';
import IconLink from 'icons/tabler/link.svg?raw';
import IconPalette from 'icons/tabler/palette.svg?raw';
import IconPhoto from 'icons/tabler/photo.svg?raw';
import IconReplace from 'icons/tabler/replace.svg?raw';
import IconTextCaption from 'icons/tabler/text-caption.svg?raw';
import IconUpload from 'icons/tabler/upload.svg?raw';
import { getDefaultImageWidth, getImageSourceForWidth, getMaxImageWidth } from './extensions';
import { openMediaPicker } from './mediaPicker';
import {
    createBoundsModifier,
    createButton,
    createElement,
    createFieldId,
    createFormButtons,
    createIcon,
    createNewWindowField,
    createPreventOverflowModifier,
    createRemoveLinkButton,
    createUrlField,
    FLOATING_OFFSET,
    getField,
    scrollIntoViewIfNeeded,
    setInvalid,
} from './popover';
import { getClasses, getImageAttributesKey, getImageContext, getSelectedImage, hasStyleClass } from './styles';

const ALIGNMENTS = [
    { value: '', icon: IconBan, title: () => Translator.trans('None') },
    { value: 'left', icon: IconFloatLeft, title: () => Translator.trans('Left') },
    { value: 'right', icon: IconFloatRight, title: () => Translator.trans('Right') },
];

const UPLOAD_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

const UPLOAD_ACCEPT = UPLOAD_EXTENSIONS.map(extension => `.${extension}`).join(',');

const CONFLICT_ASK = 'ask';

const PANEL_MIN_HEIGHT = 160;

const UPLOADED_IMAGE_LOAD_ATTEMPTS = 3;

const UPLOADED_IMAGE_LOAD_DELAY = 1000;

const createToolbarButton = (icon, title, action) =>
    createElement(
        'button',
        {
            type: 'button',
            className: 'btn btn-icon btn-sm btn-ghost-secondary',
            title,
            'aria-label': title,
            dataset: { imageAction: action, bsToggle: 'tooltip' },
        },
        [createIcon(icon)],
    );

const createOptionButton = (content, isActive, dataset, title = null) =>
    createElement(
        'button',
        {
            type: 'button',
            className: `btn btn-sm btn-outline-secondary${isActive ? ' active' : ''}`,
            'aria-pressed': String(isActive),
            dataset,
            ...(title === null ? {} : { title, 'aria-label': title }),
        },
        content,
    );

export const loadNaturalWidth = src =>
    new Promise(resolve => {
        const image = new window.Image();
        image.addEventListener('load', () => resolve(image.naturalWidth || null));
        image.addEventListener('error', () => resolve(null));
        image.src = getImageSourceForWidth(src, null);
    });

export const loadUploadedImage = async src => {
    for (let attempt = 1; ; attempt++) {
        const naturalWidth = await loadNaturalWidth(src);

        if (naturalWidth !== null || attempt === UPLOADED_IMAGE_LOAD_ATTEMPTS) {
            return naturalWidth;
        }

        await new Promise(resolve => setTimeout(resolve, UPLOADED_IMAGE_LOAD_DELAY));
    }
};

const setOptionActive = (group, button) => {
    for (const option of group.querySelectorAll('button')) {
        option.classList.toggle('active', option === button);
        option.setAttribute('aria-pressed', String(option === button));
    }
};

export default class ImageToolbar {
    constructor(
        element,
        editor,
        {
            root,
            boundary,
            mediaPickerUrl,
            mediaUploadUrl,
            getBounds,
            mode,
            imageWidths,
            imageDefaultWidth,
            imageAllowedSizes,
        },
    ) {
        this.element = element;
        this.editor = editor;
        this.root = root;
        this.boundary = boundary;
        this.mediaPickerUrl = mediaPickerUrl;
        this.mediaUploadUrl = mediaUploadUrl;
        this.getBounds = getBounds;
        this.imageStyles = mode.styles.filter(style => style.element === 'image');
        this.imageWidths = imageWidths;
        this.imageDefaultWidth = imageDefaultWidth;
        this.imageAllowedSizes = imageAllowedSizes;
        this.maxImageWidth = getMaxImageWidth(imageAllowedSizes);
        this.anchor = null;
        this.panel = null;
        this.popper = null;
        this.alignIcon = IconFloatLeft;

        this.row = createElement('div', { className: 'wysiwyg-image-toolbar gap-1 p-1', role: 'toolbar' }, [
            createToolbarButton(IconReplace, Translator.trans('Replace image'), 'replace'),
            createToolbarButton(IconAlt, Translator.trans('Alternative text'), 'alt'),
            createToolbarButton(IconFloatLeft, Translator.trans('Alignment'), 'align'),
            createToolbarButton(IconArrowsHorizontal, Translator.trans('Width'), 'width'),
            createToolbarButton(IconLink, Translator.trans('Link'), 'link'),
            createToolbarButton(IconTextCaption, Translator.trans('Caption'), 'caption'),
            ...(this.imageStyles.length > 0
                ? [createToolbarButton(IconPalette, Translator.trans('Style'), 'styles')]
                : []),
        ]);
        this.tooltips = [...this.row.children].map(button => new Tooltip(button, { trigger: 'hover' }));
        this.panelElement = createElement('div', {
            className: 'wysiwyg-floating wysiwyg-image-panel',
            hidden: true,
            tabIndex: -1,
        });
        element.replaceChildren(this.row, this.panelElement);
        this.panelResizeObserver = new ResizeObserver(() => {
            if (this.panel !== null && !this.panelElement.hidden) {
                this.scrollIntoView();
            }
        });
        this.panelResizeObserver.observe(this.panelElement);

        this.onTransaction = ({ transaction }) => this.handleTransaction(transaction);
        this.onMouseDown = event => {
            if (event.target.closest('[data-image-action]')) {
                event.preventDefault();
            }
        };
        this.onClick = event => this.handleClick(event);
        this.onKeyDown = event => this.handleKeyDown(event);
        this.onFocusOut = event => this.handleFocusOut(event);
        this.onDocumentPointerDown = event => this.handleDocumentPointerDown(event);

        editor.on('transaction', this.onTransaction);
        element.addEventListener('mousedown', this.onMouseDown);
        element.addEventListener('click', this.onClick);
        element.addEventListener('keydown', this.onKeyDown);
        element.addEventListener('focusout', this.onFocusOut);
        document.addEventListener('pointerdown', this.onDocumentPointerDown, true);
    }

    hasFocus() {
        return this.editor.isFocused || this.element.contains(document.activeElement);
    }

    handleTransaction(transaction) {
        if (this.anchor !== null && this.panel !== null) {
            this.mapAnchor(transaction);

            if (this.isSelectionAtAnchor()) {
                this.popper?.update();
            } else {
                this.hide();
            }

            return;
        }

        const blurTarget = transaction.getMeta('blur')?.event.relatedTarget;

        if (blurTarget && this.element.contains(blurTarget)) {
            return;
        }

        const image = getImageContext(this.editor.state);

        if (image !== null && this.hasFocus()) {
            this.showRow(image.pos);
        } else {
            this.hide();
        }
    }

    mapAnchor(transaction) {
        if (this.anchor.type === 'image') {
            const result = transaction.mapping.mapResult(this.anchor.pos, 1);
            this.anchor.pos = result.deleted ? -1 : result.pos;
        } else {
            this.anchor.from = transaction.mapping.map(this.anchor.from, 1);
            this.anchor.to = Math.max(this.anchor.from, transaction.mapping.map(this.anchor.to, -1));
        }
    }

    isSelectionAtAnchor() {
        const image = getSelectedImage(this.editor.state);

        if (this.anchor.type === 'image') {
            return image !== null && image.pos === this.anchor.pos;
        }

        return image === null && this.editor.state.selection.from === this.anchor.from;
    }

    getImageElement() {
        const dom = this.editor.view.nodeDOM(this.anchor.pos);

        return dom?.localName === 'img' ? dom : dom?.querySelector('img');
    }

    getAnchorRect() {
        if (this.anchor.type === 'insert') {
            const { view } = this.editor;
            const start = view.coordsAtPos(this.anchor.from);

            return {
                top: start.top,
                bottom: start.bottom,
                left: start.left,
                right: start.left,
                width: 0,
                height: start.bottom - start.top,
            };
        }

        return this.getImageElement().getBoundingClientRect();
    }

    getRowReferenceRect() {
        const rect = this.getAnchorRect();

        if (this.anchor.type === 'insert') {
            return rect;
        }

        const bounds = this.getBounds();
        const rowHeight = this.row.offsetHeight;
        const top =
            rect.height >= rowHeight + 2 * FLOATING_OFFSET
                ? Math.min(Math.max(rect.top, bounds.top) + FLOATING_OFFSET, rect.bottom - rowHeight - FLOATING_OFFSET)
                : rect.top + (rect.height - rowHeight) / 2;

        return {
            top,
            bottom: top,
            left: rect.left,
            right: rect.right,
            width: rect.width,
            height: 0,
            x: rect.left,
            y: top,
        };
    }

    updateVisibility() {
        if (this.anchor === null || this.anchor.type === 'insert') {
            return;
        }

        const rect = this.getAnchorRect();
        const bounds = this.getBounds();
        const visibleHeight = Math.min(rect.bottom, bounds.bottom) - Math.max(rect.top, bounds.top);
        this.element.toggleAttribute(
            'data-wysiwyg-out-of-view',
            visibleHeight < Math.min(rect.height, this.row.offsetHeight),
        );
    }

    position() {
        this.element.hidden = false;

        if (this.popper !== null) {
            this.popper.update();

            return;
        }

        const isInsert = this.anchor.type === 'insert';
        this.popper = Popper.createPopper(
            { getBoundingClientRect: () => this.getRowReferenceRect(), contextElement: this.editor.view.dom },
            this.element,
            {
                placement: isInsert ? 'bottom-start' : 'bottom',
                modifiers: [
                    createBoundsModifier(this.getBounds),
                    { name: 'offset', options: { offset: [0, isInsert ? FLOATING_OFFSET : 0] } },
                    { name: 'flip', enabled: isInsert, options: { fallbackPlacements: ['top-start'] } },
                    createPreventOverflowModifier(this.boundary),
                    {
                        name: 'wysiwygVisibility',
                        enabled: true,
                        phase: 'afterWrite',
                        fn: () => {
                            this.updateVisibility();
                            this.placePanel();
                        },
                    },
                ],
            },
        );
    }

    placePanel() {
        if (this.row.hidden || this.panelElement.hidden) {
            this.panelElement.style.left = '';

            return;
        }

        const boundary = this.boundary.getBoundingClientRect();
        const rowRect = this.row.getBoundingClientRect();
        const width = this.panelElement.offsetWidth;
        const left = Math.min(
            Math.max(rowRect.left + (rowRect.width - width) / 2, boundary.left + FLOATING_OFFSET),
            boundary.right - FLOATING_OFFSET - width,
        );
        this.panelElement.style.left = `${left - this.element.getBoundingClientRect().left}px`;
    }

    showRow(pos) {
        if (this.anchor?.type === 'image' && this.anchor.pos === pos) {
            this.updateRowState();
            this.popper?.update();

            return;
        }

        this.destroyPopper();
        this.anchor = { type: 'image', pos };
        this.row.hidden = false;
        this.updateRowState();
        this.position();
    }

    updateRowState() {
        const image = getImageContext(this.editor.state);
        const captionButton = this.row.querySelector('[data-image-action="caption"]');
        const hasCaption = image?.node.type.name === 'figure';
        captionButton.disabled = !hasCaption && !this.editor.can().setImageCaption(true);
        const setActions = image === null ? new Set() : this.getSetActions(image);

        for (const button of this.row.querySelectorAll('[data-image-action]')) {
            const action = button.dataset.imageAction;
            const isSet = setActions.has(action);
            button.classList.toggle('active', isSet);
            button.setAttribute('aria-pressed', String(isSet));

            if (action !== 'caption') {
                button.setAttribute('aria-expanded', String(action === this.panel));
            }
        }

        const alignButton = this.row.querySelector('[data-image-action="align"]');
        const alignIcon = image?.node.attrs.float === 'right' ? IconFloatRight : IconFloatLeft;

        if (this.alignIcon !== alignIcon) {
            this.alignIcon = alignIcon;
            alignButton.replaceChildren(createIcon(alignIcon));
        }
    }

    getSetActions(image) {
        const { attrs } = image.node;
        const isFigure = image.node.type.name === 'figure';
        const values = {
            alt: (attrs.alt ?? '').trim() !== '',
            align: Boolean(attrs.float),
            width: attrs.width !== null && attrs.width !== undefined && String(attrs.width) !== '',
            link: Boolean(isFigure ? attrs.href : this.getImageLink(image)),
            caption: isFigure,
            styles: this.imageStyles.some(style =>
                getClasses(attrs[getImageAttributesKey(image.node)]).includes(style.class_name),
            ),
        };

        return new Set(Object.keys(values).filter(action => values[action]));
    }

    openInsert() {
        const { from, to } = this.editor.state.selection;
        this.hide();
        this.anchor = { type: 'insert', from, to };
        this.row.hidden = true;
        this.openPanel('replace');
    }

    setTooltipsEnabled(isEnabled) {
        for (const tooltip of this.tooltips) {
            tooltip.hide();

            if (isEnabled) {
                tooltip.enable();
            } else {
                tooltip.disable();
            }
        }
    }

    openPanel(name) {
        this.panel = name;
        this.setTooltipsEnabled(false);
        const image = getSelectedImage(this.editor.state);
        const attributes = this.anchor.type === 'image' && image !== null ? image.node.attrs : {};
        this.panelElement.replaceChildren(...this.createPanelContent(name, image, attributes));
        this.panelElement.hidden = false;
        this.updateRowState();
        this.position();
        this.scrollIntoView();
        this.focusFirstControl();
    }

    focusFirstControl() {
        const firstControl =
            this.panelElement.querySelector('input:enabled:not([type="checkbox"]):not([type="file"])') ??
            this.panelElement.querySelector('[data-popover-field] > .active') ??
            this.panelElement.querySelector('input:enabled, button:enabled');
        firstControl?.focus({ preventScroll: true });
    }

    getScrollAnchorRect() {
        return this.row.hidden ? this.getAnchorRect() : this.row.getBoundingClientRect();
    }

    scrollIntoView() {
        this.panelElement.style.maxHeight = '';
        scrollIntoViewIfNeeded(() => this.getScrollAnchorRect(), this.panelElement, this.getBounds, this.popper);
        this.limitPanelHeight();
    }

    limitPanelHeight() {
        const panelRect = this.panelElement.getBoundingClientRect();
        const maxHeight = Math.max(this.getBounds().bottom - FLOATING_OFFSET - panelRect.top, PANEL_MIN_HEIGHT);
        this.panelElement.style.maxHeight = panelRect.height > maxHeight + 1 ? `${Math.floor(maxHeight)}px` : '';
    }

    closePanel() {
        this.panel = null;
        this.setTooltipsEnabled(true);
        this.panelElement.style.maxHeight = '';
        this.panelElement.hidden = true;
        this.panelElement.replaceChildren();

        if (this.anchor?.type === 'insert') {
            this.hide();
        } else {
            this.updateRowState();
            this.popper?.update();
        }
    }

    createPanelContent(name, image, attributes) {
        switch (name) {
            case 'replace':
                return this.createReplacePanel(attributes);
            case 'alt':
                return this.createAltPanel(attributes);
            case 'align':
                return this.createAlignPanel(attributes);
            case 'width':
                return this.createWidthPanel(attributes);
            case 'link':
                return this.createLinkPanel(image);
            default:
                return this.createStylesPanel();
        }
    }

    createReplacePanel(attributes) {
        const preview = createElement('img', { className: 'wysiwyg-image-preview', alt: '', hidden: true });
        preview.addEventListener('error', () => {
            preview.hidden = true;
        });
        preview.addEventListener('load', () => {
            preview.hidden = false;
            this.popper?.update();
        });

        const urlField = createUrlField(Translator.trans('or enter a URL'), attributes.src ?? '', false);
        urlField.querySelector('input').addEventListener('change', () => this.updatePreview());

        this.uploadArea = createElement('div', { className: 'wysiwyg-image-upload' });
        this.uploadMessage = createElement('div', { className: 'invalid-feedback mb-2' });
        const dropZone = createElement('div', { className: 'wysiwyg-image-preview-box mb-2' }, [
            preview,
            this.uploadArea,
        ]);
        this.bindDropZone(dropZone);
        this.dropZone = dropZone;

        const content = [
            createButton(
                Translator.trans('Choose from Media'),
                'media',
                'btn btn-primary btn-sm w-100 mb-2',
                IconPhoto,
            ),
            dropZone,
            this.uploadMessage,
            urlField,
            createFormButtons(),
        ];
        this.preview = preview;
        this.isUploading = false;
        this.showUploadPrompt();
        queueMicrotask(() => this.updatePreview());

        return content;
    }

    bindDropZone(dropZone) {
        const isFileDrag = event => event.dataTransfer?.types.includes('Files') === true;

        dropZone.addEventListener('dragover', event => {
            if (!isFileDrag(event)) {
                return;
            }

            event.preventDefault();
            event.dataTransfer.dropEffect = this.isUploading ? 'none' : 'copy';
            dropZone.classList.add('media-drop-zone-active');
        });
        dropZone.addEventListener('dragleave', event => {
            if (!dropZone.contains(event.relatedTarget)) {
                dropZone.classList.remove('media-drop-zone-active');
            }
        });
        dropZone.addEventListener('drop', event => {
            if (!isFileDrag(event)) {
                return;
            }

            event.preventDefault();
            dropZone.classList.remove('media-drop-zone-active');
            const [file] = event.dataTransfer.files;

            if (file !== undefined && !this.isUploading) {
                this.uploadImage(file);
            }
        });
    }

    showUploadPrompt() {
        const fileInput = createElement('input', { type: 'file', accept: UPLOAD_ACCEPT, hidden: true });
        fileInput.addEventListener('change', () => {
            const [file] = fileInput.files;

            if (file !== undefined) {
                this.uploadImage(file);
            }
        });

        this.uploadArea.replaceChildren(
            createElement('span', {
                className: 'text-secondary',
                textContent: Translator.trans('Drop files here or upload them.'),
            }),
            createButton(Translator.trans('Upload'), 'upload', 'btn btn-sm', IconUpload),
            fileInput,
        );
    }

    showUploadConflict(file, suggestedName) {
        const conflictButton = (label, action, className) => {
            const button = createButton(label, action, className);
            button.addEventListener('click', () => {
                if (action === 'uploadCancel') {
                    this.setPanelControlsDisabled(false);
                    this.showUploadPrompt();
                    this.focusFirstControl();
                } else {
                    this.upload(file, action === 'uploadOverwrite' ? 'overwrite' : 'rename');
                }
            });

            return button;
        };
        const names = { '%name%': file.name, '%suggestedName%': suggestedName };
        const question = Translator.trans(
            '"%name%" already exists in the folder. Do you want to overwrite it, or save it as "%suggestedName%"?',
            { name: '%name%', suggestedName: '%suggestedName%' },
        );

        this.setPanelControlsDisabled(true);
        this.uploadArea.replaceChildren(
            createElement(
                'div',
                { className: 'alert alert-warning mb-0 text-start', role: 'alert' },
                question
                    .split(/(%name%|%suggestedName%)/)
                    .map(part =>
                        part in names
                            ? createElement('strong', { className: 'text-nowrap', textContent: names[part] })
                            : part,
                    ),
            ),
            createElement('div', { className: 'd-grid gap-2 w-100' }, [
                conflictButton(Translator.trans('Save under the new name'), 'uploadRename', 'btn btn-sm btn-primary'),
                conflictButton(Translator.trans('Overwrite'), 'uploadOverwrite', 'btn btn-sm btn-outline-danger'),
                conflictButton(Translator.trans('Cancel'), 'uploadCancel', 'btn btn-sm btn-ghost-secondary'),
            ]),
        );
    }

    setPanelControlsDisabled(isDisabled) {
        for (const control of this.panelElement.querySelectorAll('button, input')) {
            control.disabled = isDisabled;
        }
    }

    setUploading(isUploading) {
        this.isUploading = isUploading;
        this.setPanelControlsDisabled(isUploading);

        if (isUploading) {
            this.uploadArea.replaceChildren(
                createElement('span', { className: 'spinner-border spinner-border-sm', role: 'status' }),
            );
            this.panelElement.focus({ preventScroll: true });
        }
    }

    uploadImage(file) {
        this.clearUploadError();
        const extension = file.name.split('.').pop().toLowerCase();

        if (file.name.includes('.') && UPLOAD_EXTENSIONS.includes(extension)) {
            this.upload(file, CONFLICT_ASK);

            return;
        }

        this.showUploadError(Translator.trans('File type of "%name%" is not allowed.', { name: file.name }));
    }

    showUploadError(message) {
        this.uploadMessage.textContent = message;
        this.uploadMessage.classList.add('d-block');
        this.dropZone.classList.add('border-danger');
    }

    clearUploadError() {
        this.uploadMessage.classList.remove('d-block');
        this.dropZone.classList.remove('border-danger');
    }

    async upload(file, conflict) {
        const uploadArea = this.uploadArea;
        const formData = new FormData();
        formData.append('path', '');
        formData.append('file', file);
        formData.append('conflict', conflict);

        this.clearUploadError();
        this.setUploading(true);
        let response = null;

        try {
            response = await fetch(this.mediaUploadUrl, {
                method: 'POST',
                body: formData,
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
                credentials: 'same-origin',
            });
        } catch {
            response = null;
        }

        const data = await response?.json().catch(() => null);
        const isUploaded = response?.ok === true && Boolean(data?.url);
        const naturalWidth = isUploaded ? await loadUploadedImage(data.url) : null;

        if (!this.panelElement.contains(uploadArea)) {
            return;
        }

        this.setUploading(false);

        if (isUploaded && naturalWidth === null) {
            this.showUploadPrompt();
            this.showUploadError(
                Translator.trans(
                    'The image was uploaded to Media but could not be loaded. Choose it from Media in a moment.',
                ),
            );
        } else if (isUploaded) {
            this.showUploadPrompt();
            getField(this.panelElement, 'url').value = data.url;
            setInvalid(this.panelElement, 'url', false);
            this.updatePreview();
        } else if (response?.status === 409 && data?.suggestedName) {
            this.showUploadConflict(file, data.suggestedName);
        } else {
            this.showUploadPrompt();
            this.showUploadError(
                response?.status === 422 && data?.message
                    ? data.message
                    : Translator.trans('Error occurred, try again please.'),
            );
        }

        if (document.activeElement === this.panelElement) {
            this.focusFirstControl();
        }
    }

    updatePreview() {
        const url = getField(this.panelElement, 'url')?.value.trim() ?? '';

        if (url === '') {
            this.preview.hidden = true;
            this.preview.removeAttribute('src');
        } else if (this.preview.getAttribute('src') !== url) {
            this.preview.src = url;
        }
    }

    createAltPanel(attributes) {
        return [
            createElement('label', { className: 'form-label', textContent: Translator.trans('Alternative text') }, [
                createElement('input', {
                    type: 'text',
                    className: 'form-control form-control-sm mt-1',
                    value: attributes.alt ?? '',
                    dataset: { popoverField: 'alt' },
                }),
            ]),
            createFormButtons(),
        ];
    }

    createAlignPanel(attributes) {
        const current = attributes.float ?? '';

        return [
            createElement(
                'div',
                { className: 'wysiwyg-image-options mb-2', role: 'group', dataset: { popoverField: 'float' } },
                ALIGNMENTS.map(({ value, icon, title }) =>
                    createOptionButton([createIcon(icon), title()], value === current, { value }),
                ),
            ),
            createFormButtons(),
        ];
    }

    createWidthPanel(attributes) {
        const current = attributes.width === null || attributes.width === undefined ? '' : String(attributes.width);
        const originalButton = createOptionButton(Translator.trans('Original'), false, { original: '' });
        const presets = createElement(
            'div',
            { className: 'wysiwyg-image-options mb-2', role: 'group', dataset: { popoverField: 'widthOptions' } },
            [
                ...this.imageWidths.map(width =>
                    createOptionButton(`${width} px`, String(width) === current, { width: String(width) }),
                ),
                originalButton,
            ],
        );
        const inputId = createFieldId('wysiwyg-width');
        const input = createElement('input', {
            type: 'number',
            id: inputId,
            min: '1',
            ...(Number.isFinite(this.maxImageWidth) ? { max: String(this.maxImageWidth) } : {}),
            step: '1',
            className: 'form-control',
            value: current,
            dataset: { popoverField: 'width' },
        });
        input.addEventListener('input', () => this.updateWidthOptions(presets, input.value));

        const formButtons = createFormButtons();
        const applyButton = formButtons.querySelector('[data-popover-action="apply"]');
        originalButton.disabled = true;
        applyButton.disabled = true;
        this.naturalWidth = undefined;
        loadNaturalWidth(attributes.src).then(naturalWidth => {
            if (this.panelElement.contains(originalButton)) {
                this.naturalWidth = naturalWidth;
                originalButton.disabled = false;
                applyButton.disabled = false;
                this.updateWidthOptions(presets, input.value);
            }
        });

        return [
            presets,
            createElement('label', {
                className: 'form-label',
                htmlFor: inputId,
                textContent: Translator.trans('Custom width'),
            }),
            createElement('div', { className: 'input-group input-group-sm mb-2' }, [
                input,
                createElement('span', { className: 'input-group-text', textContent: 'px' }),
            ]),
            formButtons,
        ];
    }

    getOriginalWidth() {
        return this.naturalWidth === null || this.naturalWidth === undefined
            ? ''
            : String(Math.min(this.naturalWidth, this.maxImageWidth));
    }

    updateWidthOptions(presets, value) {
        const original = this.getOriginalWidth();
        setOptionActive(
            presets,
            presets.querySelector(`[data-width="${value}"]`) ??
                (value !== '' && value === original ? presets.querySelector('[data-original]') : null),
        );
    }

    createLinkPanel(image) {
        const href = image.node.type.name === 'figure' ? image.node.attrs.href : this.getImageLink(image)?.attrs.href;
        const target =
            image.node.type.name === 'figure' ? image.node.attrs.target : this.getImageLink(image)?.attrs.target;

        return [
            createUrlField(Translator.trans('URL'), href ?? ''),
            createNewWindowField(target === '_blank'),
            createFormButtons(href ? [createRemoveLinkButton()] : []),
        ];
    }

    getImageLink(image) {
        return image.node.marks.find(mark => mark.type.name === 'link');
    }

    createStylesPanel() {
        return [
            ...this.imageStyles.map(style =>
                createElement('label', { className: 'form-check form-switch mb-2' }, [
                    createElement('input', {
                        type: 'checkbox',
                        className: 'form-check-input',
                        checked: hasStyleClass(this.editor.state, 'image', style.class_name),
                        dataset: { popoverField: 'style', className: style.class_name },
                    }),
                    createElement('span', { className: 'form-check-label', textContent: style.title }),
                ]),
            ),
            createFormButtons(),
        ];
    }

    handleClick(event) {
        const imageAction = event.target.closest('[data-image-action]')?.dataset.imageAction;

        if (imageAction !== undefined && getSelectedImage(this.editor.state) === null) {
            const context = getImageContext(this.editor.state);

            if (context !== null) {
                this.editor.commands.setNodeSelection(context.pos);
            }
        }

        if (imageAction === 'caption') {
            const image = getSelectedImage(this.editor.state);
            this.closePanel();
            this.editor
                .chain()
                .focus()
                .setImageCaption(image?.node.type.name !== 'figure')
                .run();
        } else if (imageAction !== undefined) {
            if (this.panel === imageAction) {
                this.closePanel();
                this.editor.commands.focus();
            } else {
                this.openPanel(imageAction);
            }
        }

        const optionButton = event.target.closest('[data-popover-field] > button');

        if (optionButton !== null) {
            this.selectOption(optionButton);
        }

        const action = event.target.closest('[data-popover-action]')?.dataset.popoverAction;

        if (action === 'upload') {
            this.uploadArea.querySelector('input[type="file"]').click();
        } else if (action === 'media') {
            openMediaPicker(this.mediaPickerUrl, url => {
                getField(this.panelElement, 'url').value = url;
                setInvalid(this.panelElement, 'url', false);

                if (this.panel === 'replace') {
                    this.clearUploadError();
                    this.updatePreview();
                }
            });
        } else if (action === 'removeLink') {
            this.applyAndClose(chain => chain.setImageLink(null));
        } else if (action === 'cancel') {
            this.closePanel();
            this.editor.commands.focus();
        } else if (action === 'apply') {
            this.apply();
        }
    }

    selectOption(button) {
        const group = button.parentElement;
        setOptionActive(group, button);

        if (group.dataset.popoverField !== 'widthOptions') {
            return;
        }

        const input = getField(this.panelElement, 'width');
        input.value = 'original' in button.dataset ? this.getOriginalWidth() : button.dataset.width;
    }

    handleKeyDown(event) {
        if (this.panel === null) {
            return;
        }

        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            this.closePanel();
            this.editor.commands.focus();
        } else if (event.key === 'Enter' && event.target.localName === 'input' && event.target.type !== 'checkbox') {
            event.preventDefault();
            this.apply();
        }
    }

    handleFocusOut(event) {
        if (this.panel === null && !this.element.contains(event.relatedTarget) && !this.editor.isFocused) {
            this.hide();
        }
    }

    handleDocumentPointerDown(event) {
        if (
            this.panel === null ||
            this.root.contains(event.target) ||
            event.target.closest?.('.modal, .modal-backdrop')
        ) {
            return;
        }

        this.hide();
    }

    applyAndClose(callback) {
        this.closePanel();
        callback(this.editor.chain().focus()).run();
    }

    apply() {
        switch (this.panel) {
            case 'replace':
                this.applyReplace();
                break;
            case 'alt': {
                const alt = getField(this.panelElement, 'alt').value;
                this.applyAndClose(chain => chain.setImageAttributes({ alt: alt === '' ? null : alt }));
                break;
            }
            case 'align': {
                const float = this.panelElement.querySelector('[data-popover-field="float"] .active')?.dataset.value;
                this.applyAndClose(chain => chain.setImageAttributes({ float: float ? float : null }));
                break;
            }
            case 'width':
                this.applyWidth();
                break;
            case 'link':
                this.applyLink();
                break;
            default:
                this.applyStyles();
        }
    }

    applyReplace() {
        const src = getField(this.panelElement, 'url').value.trim();
        setInvalid(this.panelElement, 'url', src === '');

        if (src === '') {
            this.scrollIntoView();

            return;
        }

        const { anchor } = this;

        loadNaturalWidth(src).then(naturalWidth => {
            if (this.anchor !== anchor || this.panel !== 'replace') {
                return;
            }

            const options = { naturalWidth, allowedSizes: this.imageAllowedSizes };
            const attributes = {
                src,
                width: getDefaultImageWidth(src, { ...options, defaultWidth: this.imageDefaultWidth }),
            };

            if (anchor.type === 'insert') {
                const { from, to } = anchor;
                this.applyAndClose(chain => chain.setTextSelection({ from, to }).insertImage(attributes, options));
            } else {
                this.applyAndClose(chain => chain.setImageAttributes(attributes, options));
            }
        });
    }

    applyWidth() {
        const input = getField(this.panelElement, 'width');

        if (this.naturalWidth === undefined) {
            return;
        }

        if (!input.checkValidity()) {
            input.reportValidity();

            return;
        }

        const width = input.value === '' ? null : Number(input.value);
        this.applyAndClose(chain =>
            chain.setImageAttributes(
                { width },
                { naturalWidth: this.naturalWidth, allowedSizes: this.imageAllowedSizes },
            ),
        );
    }

    applyLink() {
        const url = getField(this.panelElement, 'url').value.trim();

        if (url !== '' && !isAllowedUri(url)) {
            setInvalid(this.panelElement, 'url', true);
            this.scrollIntoView();

            return;
        }

        const target = getField(this.panelElement, 'newWindow').checked ? '_blank' : null;
        this.applyAndClose(chain => chain.setImageLink(url === '' ? null : { href: url, target }));
    }

    applyStyles() {
        const changedStyles = [...this.panelElement.querySelectorAll('[data-popover-field="style"]')].filter(
            input => input.checked !== hasStyleClass(this.editor.state, 'image', input.dataset.className),
        );
        this.applyAndClose(chain =>
            changedStyles.reduce(
                (currentChain, input) => currentChain.toggleStyleClass('image', input.dataset.className),
                chain,
            ),
        );
    }

    destroyPopper() {
        this.popper?.destroy();
        this.popper = null;
    }

    hide() {
        this.anchor = null;
        this.panel = null;
        this.setTooltipsEnabled(true);
        this.preview = null;
        this.panelElement.style.maxHeight = '';
        this.panelElement.hidden = true;
        this.panelElement.replaceChildren();
        this.element.hidden = true;
        this.element.removeAttribute('data-wysiwyg-out-of-view');
        this.destroyPopper();
    }

    destroy() {
        this.editor.off('transaction', this.onTransaction);
        document.removeEventListener('pointerdown', this.onDocumentPointerDown, true);
        this.panelResizeObserver.disconnect();
        this.hide();

        for (const tooltip of this.tooltips) {
            tooltip.dispose();
        }
    }
}
