const toolbarItems = new Map();

export const registerWysiwygToolbarItem = (name, definition) => {
    toolbarItems.set(name, definition);
};

export const getWysiwygToolbarItem = name => {
    const item = toolbarItems.get(name);

    if (item === undefined) {
        throw new Error(`WYSIWYG toolbar item "${name}" is not registered.`);
    }

    return item;
};

const extensions = [];

export const registerWysiwygExtension = extension => {
    extensions.push(extension);
};

export const getWysiwygExtensions = () => [...extensions];
