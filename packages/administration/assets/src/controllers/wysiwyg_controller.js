import { Controller } from '@hotwired/stimulus';
import { findDocumentPosition, getClickedTextPosition } from '../js/wysiwyg/caret';
import { formatSource } from '../js/wysiwyg/sourceFormat';
import SourceHighlight from '../js/wysiwyg/sourceHighlight';
import { prepareSurface } from '../js/wysiwyg/surface';
import Toolbar from '../js/wysiwyg/toolbar';
import '../js/wysiwyg/toolbarItems';
import { renderWarning } from '../js/wysiwyg/warning';

const loadEditorCore = () =>
    Promise.all([
        import('../js/wysiwyg/editor'),
        import('../js/wysiwyg/lostMarkup'),
        import('../js/wysiwyg/textareaSync'),
        import('../js/wysiwyg/popover'),
        import('../js/wysiwyg/imageToolbar'),
    ]);

const STICKY_TOP_BAR_SELECTOR = 'header.navbar, aside.navbar-vertical';

let stickyTopObserver = null;

const updateStickyTop = () => {
    const stickyTopBar = [...document.querySelectorAll(STICKY_TOP_BAR_SELECTOR)].find(
        element => getComputedStyle(element).position === 'sticky',
    );
    const height = stickyTopBar === undefined ? 0 : stickyTopBar.getBoundingClientRect().height;

    document.documentElement.style.setProperty('--wysiwyg-sticky-top', `${height}px`);
};

const observeStickyTop = () => {
    if (stickyTopObserver !== null) {
        return;
    }

    stickyTopObserver = new ResizeObserver(updateStickyTop);

    for (const element of document.querySelectorAll(STICKY_TOP_BAR_SELECTOR)) {
        stickyTopObserver.observe(element);
    }
};

export default class extends Controller {
    static targets = [
        'input',
        'card',
        'surface',
        'footer',
        'toolbar',
        'source',
        'sourceContainer',
        'highlight',
        'popover',
        'imageToolbar',
        'warning',
    ];

    static values = {
        mode: Object,
        inline: Boolean,
        mediaPickerUrl: String,
        mediaUploadUrl: String,
        imageWidths: Array,
        imageDefaultWidth: Number,
        imageAllowedSizes: Array,
    };

    connect() {
        this.editor = null;
        this.isStarting = false;
        this.sourceShown = null;
        this.sourceOriginal = null;
        this.sourceHighlight = null;
        this.shadowRoot = this.surfaceTarget.shadowRoot;
        this.content = this.shadowRoot.querySelector('.user-text');

        prepareSurface(this.shadowRoot);
        this.shadowRoot.addEventListener('click', event => {
            if (this.editor === null && event.target.closest('a')) {
                event.preventDefault();
            }
        });

        this.onChange = event => {
            if (event.target !== this.inputTarget) {
                event.stopPropagation();
            }
        };
        this.element.addEventListener('change', this.onChange);
    }

    disconnect() {
        this.element.removeEventListener('change', this.onChange);
        this.popover?.destroy();
        this.imageToolbar?.destroy();
        this.toolbar?.destroy();
        this.sourceHighlight?.destroy();
        this.editor?.destroy();
        this.editor = null;
    }

    async start(event) {
        if (this.editor !== null || this.isStarting) {
            return;
        }

        this.isStarting = true;
        observeStickyTop();
        const clickedPosition = getClickedTextPosition(this.content, event.clientX, event.clientY);
        const defaultPosition = this.footerTarget.contains(event.target) ? 'start' : 'end';
        const mode = this.modeValue;
        const [
            { createEditor, getOutput, getTightHtml },
            { findLostMarkup },
            { default: TextareaSync },
            { default: Popover },
            { default: ImageToolbar },
        ] = await loadEditorCore();

        this.getTightHtml = getTightHtml;
        this.findLostMarkup = findLostMarkup;
        this.content.replaceChildren();
        this.editor = createEditor(this.content, this.inputTarget.value, {
            inline: this.inlineValue,
        });
        this.sync = new TextareaSync(this.editor, this.inputTarget, () =>
            getOutput(this.editor, { inline: this.inlineValue }),
        );
        const floatingOptions = {
            root: this.element,
            boundary: this.cardTarget,
            mediaPickerUrl: this.mediaPickerUrlValue,
            getBounds: () => this.getBounds(),
        };
        this.popover = new Popover(this.popoverTarget, this.editor, floatingOptions);
        this.imageToolbar = mode.toolbar.includes('image')
            ? new ImageToolbar(this.imageToolbarTarget, this.editor, {
                  ...floatingOptions,
                  mode,
                  mediaUploadUrl: this.mediaUploadUrlValue,
                  imageWidths: this.imageWidthsValue,
                  imageDefaultWidth: this.imageDefaultWidthValue,
                  imageAllowedSizes: this.imageAllowedSizesValue,
              })
            : null;

        this.cardTarget.classList.add('wysiwyg-started');
        this.footerTarget.hidden = true;
        this.toolbar = new Toolbar(this.toolbarTarget, mode, this.editor, this);
        this.editor.on('transaction', () => this.toolbar.update());
        this.showLostMarkup();

        const position = clickedPosition === null ? null : findDocumentPosition(this.editor.state.doc, clickedPosition);
        this.editor.commands.focus(position ?? defaultPosition);
        this.isStarting = false;
    }

    showLostMarkup() {
        renderWarning(this.warningTarget, this.findLostMarkup(this.inputTarget.value, this.getTightHtml(this.editor)));
    }

    getBounds() {
        const actionBar = document.querySelector('.action-bar-bottom');

        return {
            top: Math.max(0, this.toolbarTarget.getBoundingClientRect().bottom),
            bottom: actionBar === null ? window.innerHeight : actionBar.getBoundingClientRect().top,
        };
    }

    openLinkForm() {
        this.popover.openLinkForm();
    }

    openImageInsert() {
        this.imageToolbar.openInsert();
    }

    isSourceMode() {
        return this.sourceShown !== null;
    }

    toggleSource() {
        if (this.isSourceMode()) {
            this.closeSource();
        } else {
            this.openSource();
        }

        this.toolbar.update();
    }

    openSource() {
        this.popover.hide();
        this.imageToolbar?.hide();
        this.sourceOriginal = this.inputTarget.value;
        this.sourceShown = formatSource(this.sourceOriginal);
        this.sourceTarget.value = this.sourceShown;
        this.surfaceTarget.hidden = true;
        this.sourceContainerTarget.hidden = false;

        if (this.sourceHighlight === null) {
            this.sourceHighlight = new SourceHighlight(this.sourceTarget, this.highlightTarget);
            this.sourceTarget.addEventListener('input', () => this.syncSource());
            this.sourceHighlight.load();
        }

        this.sourceHighlight.render();
        this.sourceTarget.setSelectionRange(0, 0);
        this.sourceTarget.focus();
    }

    syncSource() {
        this.sync.write(this.sourceTarget.value === this.sourceShown ? this.sourceOriginal : this.sourceTarget.value);
    }

    closeSource() {
        const isSourceChanged = this.sourceTarget.value !== this.sourceShown;
        this.sourceShown = null;
        this.sourceOriginal = null;
        this.sourceContainerTarget.hidden = true;
        this.surfaceTarget.hidden = false;

        if (!isSourceChanged) {
            this.editor.commands.focus();

            return;
        }

        this.editor.commands.setContent(this.inputTarget.value, { emitUpdate: false });
        this.sync.reset();
        this.showLostMarkup();
        this.editor.commands.focus('end');
    }
}
