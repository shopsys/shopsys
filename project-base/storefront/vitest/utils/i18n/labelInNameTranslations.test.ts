import csAccessibility from 'public/locales/cs/accessibility.json';
import csCommon from 'public/locales/cs/common.json';
import enAccessibility from 'public/locales/en/accessibility.json';
import enCommon from 'public/locales/en/common.json';
import skAccessibility from 'public/locales/sk/accessibility.json';
import skCommon from 'public/locales/sk/common.json';
import { describe, expect, test } from 'vitest';

const translationsByLocale = {
    cs: { ...csAccessibility, ...csCommon },
    en: { ...enAccessibility, ...enCommon },
    sk: { ...skAccessibility, ...skCommon },
};

describe.each(Object.entries(translationsByLocale))('accessible names in %s', (_locale, translations) => {
    test.each([
        ['Clear all', 'Clear all active filters'],
        ['Empty', '0 items. Empty cart. Show cart popup'],
        ['Navigate to the store', 'Navigate to the store {{storeName}}'],
        ['Only goods in stock', 'Remove filter Availability only goods in stock'],
        ['Remove', 'Remove gift voucher {{ giftVoucherCode }}'],
        ['Remove', 'Remove promo code {{ promoCode }}'],
        ['Send', 'Send. Sign up for newsletter'],
        ['Store detail', 'Store detail for {{storeName}}'],
        ['View all', 'View all in {{ categoryName }}'],
    ] as const)('contain the visible text "%s"', (visibleTextKey, accessibleNameKey) => {
        expect(translations[accessibleNameKey].toLowerCase()).toContain(translations[visibleTextKey].toLowerCase());
    });
});
