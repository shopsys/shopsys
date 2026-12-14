import ModalWindow from '../utils/modalWindow';

export const openMediaPicker = (pickerUrl, onPick) => {
    const iframe = document.createElement('iframe');
    iframe.src = pickerUrl;
    iframe.style.cssText = 'width: 100%; height: 800px; border: none;';

    const modal = new ModalWindow({ content: iframe.outerHTML, size: 'xl', borderless: true });

    document.fileManagerInsertImageCallback = (_selector, url) => {
        onPick(url);
        modal.element.modal('hide');
    };

    modal.element.on('hidden.bs.modal', () => {
        delete document.fileManagerInsertImageCallback;
    });
};
