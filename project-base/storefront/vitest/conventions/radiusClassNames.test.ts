import { describe, expect, test } from 'vitest';
import { findClassNames, getUtility } from './classNames';

/**
 * Corners follow `--radius-base` in `styles/theme.css` only through the role tokens (`rounded-card`) and the component
 * tokens (`rounded-button`). This test stops the fixed Tailwind radii (the steps from `xs` to `4xl` and values in
 * brackets), which stay the same after a project changes the base. Full, no and inherited radius stay allowed.
 */
const FIXED_RADIUS_UTILITY =
    /^rounded-(?:(?:[trblse]|[tb][lr]|[se][se])-)?(?:xs|sm|md|lg|xl|[234]xl|\[(?!inherit\])|$)/;

const isFixedRadiusClass = (token: string) => FIXED_RADIUS_UTILITY.test(getUtility(token));

describe('radius class names', () => {
    test.each(['components', 'pages'])('%s round their corners with the radius tokens', (directory) => {
        expect(
            findClassNames(directory, isFixedRadiusClass),
            'Use a role token (rounded-detail, -control, -card, -surface) or a component token from styles/theme.css',
        ).toEqual({});
    });

    // Class names are joined at runtime, so Tailwind does not generate CSS for these test-only classes.
    test.each([
        ['rounded', 'xl'].join('-'),
        ['rounded', 't', '2xl'].join('-'),
        ['rounded', 'bl', 'md'].join('-'),
        ['rounded', '[8px]'].join('-'),
        // a CSS variable in parentheses, which the search splits off the class
        ['rounded', ''].join('-'),
        ['lg:hover:rounded', 'lg'].join('-'),
        ['rounded', 'sm!'].join('-'),
    ])('recognizes %s as a fixed radius', (token) => {
        expect(isFixedRadiusClass(token)).toBe(true);
    });

    test.each([
        'rounded-card',
        'rounded-t-control',
        'rounded-full',
        'rounded-none',
        ['rounded', '[inherit]'].join('-'),
    ])('does not report %s', (token) => {
        expect(isFixedRadiusClass(token)).toBe(false);
    });
});
