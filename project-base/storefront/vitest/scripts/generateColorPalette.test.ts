import { generateTheme } from 'scripts/generateColorPalette.mjs';
import { describe, expect, test } from 'vitest';

const FAMILY_NAMES = ['neutral', 'primary', 'secondary', 'red', 'orange', 'green'];

const themeWithLightHeader = [
    '@theme {',
    ...FAMILY_NAMES.map((name) => `    --color-${name}-500: #000000;`),
    '    --color-link-default: var(--color-primary-500);',
    '}',
    '',
    "[data-header-theme='light'] {",
    '    --color-primary-500: #123456;',
    '}',
    '',
].join('\n');

describe('generateColorPalette', () => {
    test('replaces the palette in @theme and keeps its override in another selector', () => {
        const generatedTheme = generateTheme(themeWithLightHeader);
        const [themeBlock, lightHeaderBlock] = generatedTheme.split("[data-header-theme='light']");

        expect(themeBlock.match(/--color-primary-\d+:/g)).toHaveLength(11);
        expect(themeBlock).toContain('    --color-primary-500: #006cd6;');
        expect(themeBlock).toContain('    --color-link-default: var(--color-primary-500);');
        expect(lightHeaderBlock).toBe(' {\n    --color-primary-500: #123456;\n}\n');
    });
});
