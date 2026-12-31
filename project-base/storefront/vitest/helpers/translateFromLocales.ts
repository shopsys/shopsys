import csAccessibility from 'public/locales/cs/accessibility.json';
import csCommon from 'public/locales/cs/common.json';
import enAccessibility from 'public/locales/en/accessibility.json';
import enCommon from 'public/locales/en/common.json';

const translationsByLocale: Record<'cs' | 'en', Record<string, string>> = {
    cs: { ...csAccessibility, ...csCommon },
    en: { ...enAccessibility, ...enCommon },
};

/** Translates by the real translations, for the tests of whole sentences */
export const translateFromLocales = (locale: 'cs' | 'en', key: string, parameters: Record<string, unknown> = {}) =>
    translationsByLocale[locale][key].replace(/{{ ?(\w+) ?}}/g, (_match, name: string) => String(parameters[name]));
