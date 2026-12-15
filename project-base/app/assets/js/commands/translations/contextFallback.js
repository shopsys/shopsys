const CONTEXT_PATTERN = /^([\s\S]*\S) \[[a-z][a-z0-9 -]*\]$/;
const SOURCE_LOCALE = 'en';

function getIdWithoutContext(id) {
    const match = id.match(CONTEXT_PATTERN);

    return match === null ? id : match[1];
}

function createTranslationId(item) {
    return item.msgctxt ? `${item.msgid} [${item.msgctxt}]` : item.msgid;
}

function addContextFallbacks(allTranslations, usedIds) {
    const result = { ...allTranslations };

    Object.keys(result).forEach(lang => {
        const msgstrById = new Map(result[lang].map(item => [item.msgid, item.msgstr]));
        const fallbacks = [];

        new Set(usedIds).forEach(id => {
            const idWithoutContext = getIdWithoutContext(id);

            if (idWithoutContext === id || msgstrById.has(id)) {
                return;
            }

            if (msgstrById.has(idWithoutContext)) {
                fallbacks.push({ msgid: id, msgstr: msgstrById.get(idWithoutContext) });
            } else if (lang === SOURCE_LOCALE) {
                fallbacks.push({ msgid: id, msgstr: idWithoutContext });
            }
        });

        result[lang] = result[lang].concat(fallbacks);
    });

    return result;
}

module.exports = { getIdWithoutContext, createTranslationId, addContextFallbacks };
