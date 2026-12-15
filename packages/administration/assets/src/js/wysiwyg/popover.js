import { Popper, Tooltip } from '@tabler/core';
import { getMarkRange, posToDOMRect } from '@tiptap/core';
import { isAllowedUri } from '@tiptap/extension-link';
import Translator from 'bazinga-translator';
import IconEdit from 'icons/tabler/edit.svg?raw';
import IconLinkOff from 'icons/tabler/link-off.svg?raw';
import IconPhoto from 'icons/tabler/photo.svg?raw';
import { LINK_HTML_ATTRIBUTES } from './extensions';
import { openMediaPicker } from './mediaPicker';
import { isImageSelected } from './toolbarItems';

export const FLOATING_OFFSET = 8;

let fieldCounter = 0;

export const createElement = (tagName, properties = {}, children = []) => {
    const element = document.createElement(tagName);

    for (const [name, value] of Object.entries(properties)) {
        if (name === 'dataset') {
            Object.assign(element.dataset, value);
        } else if (name in element) {
            element[name] = value;
        } else {
            element.setAttribute(name, value);
        }
    }

    element.append(...children);

    return element;
};

export const createIcon = svg => {
    const template = document.createElement('template');
    template.innerHTML = svg;
    const icon = template.content.firstElementChild;
    icon.classList.add('icon');

    return icon;
};

export const createButton = (label, action, className = 'btn btn-sm', icon = null) =>
    createElement('button', { type: 'button', className, dataset: { popoverAction: action } }, [
        ...(icon === null ? [] : [createIcon(icon)]),
        label,
    ]);

export const createFieldId = prefix => {
    fieldCounter += 1;

    return `${prefix}-${fieldCounter}`;
};

export const createUrlField = (label, value, mediaAction = true) => {
    const id = createFieldId('wysiwyg-url');
    const input = createElement('input', {
        type: 'text',
        id,
        className: 'form-control form-control-sm',
        value,
        dataset: { popoverField: 'url' },
    });
    input.addEventListener('input', () => input.classList.remove('is-invalid'));

    return createElement('div', { className: 'mb-2' }, [
        createElement('div', { className: 'd-flex align-items-center justify-content-between gap-2 mb-1' }, [
            createElement('label', { className: 'form-label mb-0', htmlFor: id, textContent: label }),
            ...(mediaAction
                ? [
                      createButton(
                          Translator.trans('Choose from Media'),
                          'media',
                          'btn btn-link btn-sm py-0 px-2',
                          IconPhoto,
                      ),
                  ]
                : []),
        ]),
        input,
        createElement('div', { className: 'invalid-feedback', textContent: Translator.trans('Enter a valid URL.') }),
    ]);
};

export const createNewWindowField = isChecked =>
    createElement('label', { className: 'form-check mb-2' }, [
        createElement('input', {
            type: 'checkbox',
            className: 'form-check-input',
            checked: isChecked,
            dataset: { popoverField: 'newWindow' },
        }),
        createElement('span', { className: 'form-check-label', textContent: Translator.trans('Open in new window') }),
    ]);

export const createFormButtons = (extraButtons = []) =>
    createElement('div', { className: 'd-flex align-items-center gap-2' }, [
        ...extraButtons,
        createElement('div', { className: 'ms-auto d-flex gap-2' }, [
            createButton(Translator.trans('Cancel'), 'cancel'),
            createButton(Translator.trans('Apply'), 'apply', 'btn btn-sm btn-primary'),
        ]),
    ]);

export const createRemoveLinkButton = () =>
    createButton(Translator.trans('Remove link'), 'removeLink', 'btn btn-sm', IconLinkOff);

export const getField = (root, name) => root.querySelector(`[data-popover-field="${name}"]`);

export const setInvalid = (root, name, isInvalid) => {
    const field = getField(root, name);
    field.classList.toggle('is-invalid', isInvalid);
};

export const createBoundsModifier = getBounds => ({
    name: 'wysiwygBounds',
    enabled: true,
    phase: 'beforeMain',
    fn: ({ state }) => {
        const bounds = getBounds();
        const padding = {
            top: bounds.top + FLOATING_OFFSET,
            bottom: window.innerHeight - bounds.bottom + FLOATING_OFFSET,
            left: FLOATING_OFFSET,
            right: FLOATING_OFFSET,
        };

        for (const modifier of state.orderedModifiers) {
            if (modifier.name === 'preventOverflow' || modifier.name === 'flip') {
                modifier.options = { ...modifier.options, padding };
            }
        }
    },
});

export const createPreventOverflowModifier = boundary => ({
    name: 'preventOverflow',
    options: { altAxis: false, boundary },
});

const MAX_SCROLL_ATTEMPTS = 3;

export const scrollIntoViewIfNeeded = (getAnchorRect, element, getBounds, popper) => {
    for (let attempt = 0; attempt < MAX_SCROLL_ATTEMPTS; attempt += 1) {
        popper.forceUpdate();

        const bounds = getBounds();
        const boundsTop = bounds.top + FLOATING_OFFSET;
        const boundsBottom = bounds.bottom - FLOATING_OFFSET;
        const anchorRect = getAnchorRect();
        const elementRect = element.getBoundingClientRect();
        const top = Math.min(anchorRect.top, elementRect.top);
        const bottom = Math.max(anchorRect.bottom, elementRect.bottom);

        if (top >= boundsTop && bottom <= boundsBottom) {
            return;
        }

        const distance = top < boundsTop ? top - boundsTop : Math.min(bottom - boundsBottom, top - boundsTop);

        if (Math.abs(distance) < 1) {
            break;
        }

        const scrollTop = window.scrollY;

        window.scrollBy({ top: distance, behavior: 'instant' });

        if (window.scrollY === scrollTop) {
            break;
        }
    }

    popper.forceUpdate();
};

export default class Popover {
    constructor(element, editor, { root, boundary, mediaPickerUrl, getBounds }) {
        this.element = element;
        this.editor = editor;
        this.root = root;
        this.boundary = boundary;
        this.mediaPickerUrl = mediaPickerUrl;
        this.getBounds = getBounds;
        this.state = null;
        this.anchor = null;
        this.popper = null;
        this.tooltips = [];

        this.onTransaction = ({ transaction }) => this.handleTransaction(transaction);
        this.onClick = event => this.handleClick(event);
        this.onMouseDown = event => {
            if (this.state === 'bubble') {
                event.preventDefault();
            }
        };
        this.onKeyDown = event => this.handleKeyDown(event);
        this.onFocusOut = event => this.handleFocusOut(event);
        this.onDocumentPointerDown = event => this.handleDocumentPointerDown(event);

        editor.on('transaction', this.onTransaction);
        element.addEventListener('click', this.onClick);
        element.addEventListener('mousedown', this.onMouseDown);
        element.addEventListener('keydown', this.onKeyDown);
        element.addEventListener('focusout', this.onFocusOut);
        document.addEventListener('pointerdown', this.onDocumentPointerDown, true);
    }

    getLinkRange() {
        const { $from } = this.editor.state.selection;

        return getMarkRange($from, this.editor.schema.marks.link) ?? { from: $from.pos, to: $from.pos };
    }

    updateBubble() {
        if (this.state === 'form') {
            return;
        }

        const hasFocus = this.editor.isFocused || this.element.contains(document.activeElement);

        if (hasFocus && !isImageSelected(this.editor) && this.editor.isActive('link')) {
            this.anchor = { ...this.getLinkRange(), isInsertion: false };
            this.renderBubble();
        } else {
            this.hide();
        }
    }

    handleTransaction(transaction) {
        if (this.state === 'form') {
            this.anchor.from = transaction.mapping.map(this.anchor.from, 1);
            this.anchor.to = Math.max(this.anchor.from, transaction.mapping.map(this.anchor.to, -1));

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

        this.updateBubble();
    }

    isSelectionAtAnchor() {
        const { selection } = this.editor.state;

        if (isImageSelected(this.editor)) {
            return false;
        }

        if (this.anchor.isInsertion) {
            return selection.from === this.anchor.from;
        }

        return selection.from >= this.anchor.from && selection.to <= this.anchor.to;
    }

    getAnchorRect() {
        return posToDOMRect(this.editor.view, this.anchor.from, this.anchor.to);
    }

    show(state, children) {
        this.disposeTooltips();
        this.state = state;
        this.element.replaceChildren(...children);
        this.tooltips = [...this.element.querySelectorAll('[data-bs-toggle="tooltip"]')].map(
            button => new Tooltip(button, { trigger: 'hover' }),
        );
        this.element.hidden = false;

        if (this.popper === null) {
            this.popper = Popper.createPopper(
                { getBoundingClientRect: () => this.getAnchorRect(), contextElement: this.editor.view.dom },
                this.element,
                {
                    placement: 'bottom-start',
                    modifiers: [
                        createBoundsModifier(this.getBounds),
                        { name: 'offset', options: { offset: [0, FLOATING_OFFSET] } },
                        { name: 'flip', options: { fallbackPlacements: ['top-start'] } },
                        createPreventOverflowModifier(this.boundary),
                        {
                            name: 'wysiwygVisibility',
                            enabled: true,
                            phase: 'afterWrite',
                            fn: () => this.updateVisibility(),
                        },
                    ],
                },
            );
        } else {
            this.popper.update();
        }

        if (state === 'form') {
            this.scrollIntoView();
        }
    }

    scrollIntoView() {
        scrollIntoViewIfNeeded(() => this.getAnchorRect(), this.element, this.getBounds, this.popper);
    }

    updateVisibility() {
        const rect = this.getAnchorRect();
        const bounds = this.getBounds();
        this.element.toggleAttribute(
            'data-wysiwyg-out-of-view',
            rect.bottom <= bounds.top || rect.top >= bounds.bottom,
        );
    }

    disposeTooltips() {
        for (const tooltip of this.tooltips) {
            tooltip.dispose();
        }

        this.tooltips = [];
    }

    hide() {
        this.disposeTooltips();
        this.state = null;
        this.anchor = null;
        this.element.hidden = true;
        this.element.removeAttribute('data-wysiwyg-out-of-view');
        this.element.replaceChildren();
        this.popper?.destroy();
        this.popper = null;
    }

    renderBubble() {
        const href = this.editor.getAttributes('link').href ?? '';

        this.show('bubble', [
            createElement('div', { className: 'd-flex align-items-center gap-2' }, [
                createElement('a', {
                    href,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    className: 'text-truncate flex-grow-1',
                    textContent: href,
                }),
                createButton(Translator.trans('Edit'), 'editLink', 'btn btn-sm', IconEdit),
                createElement(
                    'button',
                    {
                        type: 'button',
                        className: 'btn btn-sm btn-icon',
                        title: Translator.trans('Remove link'),
                        'aria-label': Translator.trans('Remove link'),
                        dataset: { popoverAction: 'removeLink', bsToggle: 'tooltip' },
                    },
                    [createIcon(IconLinkOff)],
                ),
            ]),
        ]);
    }

    openLinkForm() {
        const isEditing = this.editor.isActive('link');

        if (isEditing) {
            this.editor.chain().extendMarkRange('link').run();
        }

        const { from, to, empty } = this.editor.state.selection;
        const attributes = isEditing ? this.editor.getAttributes('link') : {};
        this.anchor = {
            from,
            to,
            isInsertion: !isEditing && empty,
            htmlAttributes: { ...(attributes.htmlAttributes ?? {}), ...LINK_HTML_ATTRIBUTES },
        };

        this.show('form', [
            createUrlField(Translator.trans('URL'), attributes.href ?? ''),
            createNewWindowField(attributes.target === '_blank'),
            createFormButtons(),
        ]);
        getField(this.element, 'url').focus({ preventScroll: true });
    }

    handleClick(event) {
        const action = event.target.closest('[data-popover-action]')?.dataset.popoverAction;

        if (action === 'editLink') {
            this.openLinkForm();
        } else if (action === 'removeLink') {
            this.editor.chain().focus().extendMarkRange('link').unsetLink().run();
        } else if (action === 'media') {
            openMediaPicker(this.mediaPickerUrl, url => {
                getField(this.element, 'url').value = url;
                setInvalid(this.element, 'url', false);
            });
        } else if (action === 'cancel') {
            this.close();
        } else if (action === 'apply') {
            this.apply();
        }
    }

    handleKeyDown(event) {
        if (this.state !== 'form') {
            return;
        }

        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            this.close();
        } else if (event.key === 'Enter' && event.target.localName !== 'button') {
            event.preventDefault();
            this.apply();
        }
    }

    handleFocusOut(event) {
        if (this.state === 'bubble' && !this.element.contains(event.relatedTarget) && !this.editor.isFocused) {
            this.hide();
        }
    }

    handleDocumentPointerDown(event) {
        if (this.state !== 'form') {
            return;
        }

        if (this.root.contains(event.target) || event.target.closest?.('.modal, .modal-backdrop')) {
            return;
        }

        this.hide();
    }

    apply() {
        const url = getField(this.element, 'url').value.trim();
        const { from, to, isInsertion, htmlAttributes } = this.anchor;

        if (url !== '' && !isAllowedUri(url)) {
            setInvalid(this.element, 'url', true);
            this.scrollIntoView();

            return;
        }

        const chain = this.editor.chain().focus();

        if (url === '') {
            if (!isInsertion) {
                chain.setTextSelection({ from, to }).unsetLink();
            }

            chain.run();
            this.hide();

            return;
        }

        const attributes = {
            href: url,
            target: getField(this.element, 'newWindow').checked ? '_blank' : null,
            htmlAttributes,
        };

        if (isInsertion) {
            chain.insertContentAt(from, { type: 'text', text: url, marks: [{ type: 'link', attrs: attributes }] });
        } else {
            chain.setTextSelection({ from, to }).setLink(attributes);
        }

        chain.run();
        this.hide();
    }

    close() {
        this.hide();
        this.editor.commands.focus();
    }

    destroy() {
        this.editor.off('transaction', this.onTransaction);
        document.removeEventListener('pointerdown', this.onDocumentPointerDown, true);
        this.hide();
    }
}
