const NOT_DECOMPOSABLE_LETTERS = {
    ß: 'ss',
    ẞ: 'SS',
    æ: 'ae',
    Æ: 'AE',
    œ: 'oe',
    Œ: 'OE',
    ø: 'o',
    Ø: 'O',
    ł: 'l',
    Ł: 'L',
    đ: 'd',
    Đ: 'D',
    ð: 'd',
    Ð: 'D',
    þ: 'th',
    Þ: 'TH',
    ı: 'i',
};

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

export const splitFileName = name => {
    const dotIndex = name.lastIndexOf('.');

    if (dotIndex <= 0) {
        return { baseName: name, extension: '' };
    }

    return { baseName: name.slice(0, dotIndex), extension: name.slice(dotIndex + 1) };
};

export const toWebSafeName = value =>
    value
        .replace(/[^-.\p{L}0-9_]+/gu, '_')
        .replace(/\.{2,}/g, '.')
        .replace(/^_+|_+$/g, '')
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/[ßẞæÆœŒøØłŁđĐðÐþÞı]/g, letter => NOT_DECOMPOSABLE_LETTERS[letter])
        .replace(/[^-.a-zA-Z0-9_]+/g, '')
        .replace(/^\.+/, '');

export const formatSize = (bytes, locale) => {
    let value = bytes;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < SIZE_UNITS.length - 1) {
        value /= 1024;
        unitIndex++;
    }

    const formattedValue = new Intl.NumberFormat(locale, { maximumFractionDigits: unitIndex === 0 ? 0 : 1 }).format(
        value,
    );

    return `${formattedValue} ${SIZE_UNITS[unitIndex]}`;
};

export const joinPath = (directory, name) => (directory === '' ? name : `${directory}/${name}`);

export const getParentPath = path => {
    const slashIndex = path.lastIndexOf('/');

    return slashIndex === -1 ? '' : path.slice(0, slashIndex);
};
