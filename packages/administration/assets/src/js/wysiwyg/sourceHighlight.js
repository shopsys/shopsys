let prismPromise = null;

const loadPrism = () => {
    if (prismPromise === null) {
        window.Prism = window.Prism ?? { manual: true };
        prismPromise = import('prismjs/components/prism-core').then(async ({ default: Prism }) => {
            window.Prism = Prism;
            await import('prismjs/components/prism-markup');

            return Prism;
        });
    }

    return prismPromise;
};

export default class SourceHighlight {
    constructor(textarea, code) {
        this.textarea = textarea;
        this.code = code;
        this.prism = null;
        this.onInput = () => this.render();
        this.onScroll = () => this.syncScroll();

        textarea.addEventListener('input', this.onInput);
        textarea.addEventListener('scroll', this.onScroll);
    }

    async load() {
        this.prism = await loadPrism();
        this.render();
    }

    render() {
        const { value } = this.textarea;
        const trailingSpace = value.endsWith('\n') ? ' ' : '';

        if (this.prism === null) {
            this.code.textContent = value + trailingSpace;
        } else {
            this.code.innerHTML = this.prism.highlight(value, this.prism.languages.markup, 'markup') + trailingSpace;
        }

        this.syncScroll();
    }

    syncScroll() {
        this.code.parentElement.scrollTop = this.textarea.scrollTop;
        this.code.parentElement.scrollLeft = this.textarea.scrollLeft;
    }

    destroy() {
        this.textarea.removeEventListener('input', this.onInput);
        this.textarea.removeEventListener('scroll', this.onScroll);
    }
}
