import { addContextFallbacks, createTranslationId, getIdWithoutContext } from './contextFallback';

test.each([
    ['Search [verb]', 'Search'],
    ['New [order-status 2]', 'New'],
    ['Size [M] [unit]', 'Size [M]'],
    ['Size [M]', 'Size [M]'],
    ['Expecting [date] soon', 'Expecting [date] soon'],
    ['Search[verb]', 'Search[verb]'],
    ['[verb]', '[verb]'],
])('%j without context is %j', (id, expected) => {
    expect(getIdWithoutContext(id)).toStrictEqual(expected);
});

test.each([
    [{ msgid: 'Search', msgctxt: 'verb' }, 'Search [verb]'],
    [{ msgid: 'New', msgctxt: 'order-status 2' }, 'New [order-status 2]'],
    [{ msgid: 'Size [M]', msgctxt: 'unit' }, 'Size [M] [unit]'],
    [{ msgid: 'Search', msgctxt: null }, 'Search'],
    [{ msgid: 'Size [M]', msgctxt: null }, 'Size [M]'],
    [{ msgid: 'Search [verb]', msgctxt: null }, 'Search [verb]'],
])('translation id of %j is %j', (item, expected) => {
    expect(createTranslationId(item)).toStrictEqual(expected);
});

test('context id without translation uses translation of id without context in the same language', () => {
    const allTranslations = {
        cs: [{ msgid: 'Approved', msgstr: 'Schváleno' }],
        sk: [
            { msgid: 'Approved', msgstr: 'Schválená' },
            { msgid: 'Approved [article status]', msgstr: 'Schválený' },
        ],
        en: [],
    };

    expect(addContextFallbacks(allTranslations, ['Approved [article status]'])).toEqual({
        cs: [
            { msgid: 'Approved', msgstr: 'Schváleno' },
            { msgid: 'Approved [article status]', msgstr: 'Schváleno' },
        ],
        sk: [
            { msgid: 'Approved', msgstr: 'Schválená' },
            { msgid: 'Approved [article status]', msgstr: 'Schválený' },
        ],
        en: [{ msgid: 'Approved [article status]', msgstr: 'Approved' }],
    });
});

test('context id with explicit English translation keeps it', () => {
    const allTranslations = { en: [{ msgid: 'Link [abbreviation]', msgstr: 'L' }] };

    expect(addContextFallbacks(allTranslations, ['Link [abbreviation]'])).toEqual(allTranslations);
});

test('context id translated nowhere is left to the English fallback in other languages', () => {
    expect(addContextFallbacks({ cs: [], en: [] }, ['Open [verb]'])).toEqual({
        cs: [],
        en: [{ msgid: 'Open [verb]', msgstr: 'Open' }],
    });
});
