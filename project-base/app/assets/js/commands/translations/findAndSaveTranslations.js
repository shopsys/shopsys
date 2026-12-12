const fs = require('node:fs');
const path = require('node:path');
const PO = require('pofile');
const fileWalker = require('./fileWalker');
const parseLangFromFileName = require('./parseLangFromFileName');
const { addContextFallbacks, getIdWithoutContext } = require('./contextFallback');

function findAndSaveTranslations(translations, _dirWithJsFiles, dirWithTranslations, outputDirForExportedTranslations) {
    const wantedIds = new Set(translations.flatMap(id => [id, getIdWithoutContext(id)]));

    fileWalker(dirWithTranslations, (walkErr, filePaths) => {
        if (walkErr) {
            console.log(walkErr);
        }

        const promises = filePaths.map(filePath => {
            if (filePath.match(/(\w*)\.po$/) === null || !path.basename(filePath).startsWith('messages.')) {
                return undefined;
            }

            const lang = parseLangFromFileName(filePath);
            return new Promise((resolve, _reject) => {
                PO.load(filePath, (loadErr, po) => {
                    if (loadErr) {
                        console.log(loadErr);
                    }

                    const translated = [];
                    po.items
                        .filter(item => wantedIds.has(item.msgid))
                        .forEach(item => {
                            translated.push({
                                msgid: item.msgid,
                                msgstr: item.msgstr[0],
                            });
                        });
                    resolve({ lang, translated });
                });
            });
        });

        Promise.all(promises).then(value => {
            const allTranslations = {};
            value
                .filter(translatedObject => typeof translatedObject !== 'undefined')
                .forEach(translatedObject => {
                    if (!allTranslations[translatedObject.lang]) {
                        allTranslations[translatedObject.lang] = [];
                    }

                    const filteredTranslated = translatedObject.translated.filter(
                        item =>
                            !allTranslations[translatedObject.lang].some(
                                translation => translation.msgid === item.msgid,
                            ) && item.msgstr !== '',
                    );

                    allTranslations[translatedObject.lang] =
                        allTranslations[translatedObject.lang].concat(filteredTranslated);
                });

            fs.writeFile(
                `${outputDirForExportedTranslations}translations.json`,
                JSON.stringify(addContextFallbacks(allTranslations, translations)),
                writeErr => {
                    if (writeErr) {
                        return console.log(writeErr);
                    }

                    return console.log(
                        `Translations were saved in ${outputDirForExportedTranslations}translations.json`,
                    );
                },
            );
        });
    });
}

module.exports = findAndSaveTranslations;
