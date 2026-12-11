import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PRIMARY_BUTTON_FILL } from 'utils/colors/colors';
import { describe, expect, test } from 'vitest';

const THEME_PATH = join(__dirname, '..', '..', '..', 'styles', 'theme.css');

const getThemeColor = (theme: string, name: string): string | undefined => {
    const value = theme.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1];
    const referencedName = value?.match(/^var\((--[\w-]+)\)$/)?.[1];

    return referencedName ? getThemeColor(theme, referencedName) : value;
};

describe('PRIMARY_BUTTON_FILL', () => {
    test('matches the fill of the primary button in the theme', () => {
        const theme = readFileSync(THEME_PATH, 'utf8');

        expect(PRIMARY_BUTTON_FILL).toBe(getThemeColor(theme, '--color-button-primary-bg-default'));
    });
});
