import { fixTablesKey } from '@tiptap/pm/tables';

export default class TextareaSync {
    constructor(editor, textarea, getOutput) {
        this.textarea = textarea;
        this.getOutput = getOutput;
        this.reset();

        editor.on('update', ({ transaction }) => this.update(transaction.getMeta(fixTablesKey) !== undefined));
    }

    reset() {
        this.original = this.textarea.value;
        this.baseline = this.getOutput();
    }

    update(isNormalisation) {
        const output = this.getOutput();

        if (isNormalisation && this.textarea.value === this.original) {
            this.baseline = output;

            return;
        }

        this.write(output === this.baseline ? this.original : output);
    }

    write(value) {
        if (this.textarea.value === value) {
            return;
        }

        this.textarea.value = value;
        this.textarea.dispatchEvent(new Event('change', { bubbles: true }));
    }
}
