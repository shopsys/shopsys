import Translator from 'bazinga-translator';

const describeLostItem = item => {
    const element = `<${item.tag}>`;

    switch (item.type) {
        case 'element':
            return element;
        case 'class':
            return Translator.trans('class "%name%" on %element%', { name: item.name, element });
        case 'attribute':
            return Translator.trans('attribute "%name%" on %element%', { name: item.name, element });
        case 'style':
            return Translator.trans('style "%name%" on %element%', { name: item.name, element });
        case 'comment':
            return Translator.trans('comment');
        default:
            return Translator.trans('text');
    }
};

export const renderWarning = (element, lostItems) => {
    if (lostItems.length === 0) {
        element.hidden = true;
        element.replaceChildren();

        return;
    }

    const list = document.createElement('ul');
    list.className = 'mb-0';
    list.append(
        ...lostItems.map(item => {
            const listItem = document.createElement('li');
            listItem.textContent =
                item.count > 1 ? `${describeLostItem(item)} (${item.count}×)` : describeLostItem(item);

            return listItem;
        }),
    );

    const message = document.createElement('p');
    message.className = 'mb-1';
    message.textContent = Translator.trans('If you edit this text, the following markup will be lost:');

    element.replaceChildren(message, list);
    element.hidden = false;
};
