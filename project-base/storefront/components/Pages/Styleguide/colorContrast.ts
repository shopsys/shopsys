export type RgbColor = [red: number, green: number, blue: number];

// WCAG 2 minimums for normal text
const AA_CONTRAST_RATIO = 4.5;
const AAA_CONTRAST_RATIO = 7;

const getChannelLuminance = (channel: number) => {
    const value = channel / 255;

    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const getRelativeLuminance = ([red, green, blue]: RgbColor) =>
    0.2126 * getChannelLuminance(red) + 0.7152 * getChannelLuminance(green) + 0.0722 * getChannelLuminance(blue);

/**
 * The WCAG 2 contrast ratio of two opaque colors, from 1 (same color) to 21 (black on white).
 */
export const getContrastRatio = (firstColor: RgbColor, secondColor: RgbColor) => {
    const [lighter, darker] = [getRelativeLuminance(firstColor), getRelativeLuminance(secondColor)].sort(
        (first, second) => second - first,
    );

    return (lighter + 0.05) / (darker + 0.05);
};

export const getContrastLevel = (contrastRatio: number) => {
    if (contrastRatio >= AAA_CONTRAST_RATIO) {
        return 'AAA';
    }

    return contrastRatio >= AA_CONTRAST_RATIO ? 'AA' : 'below AA';
};

/**
 * Rounds down, so a ratio just below a WCAG minimum never reads as if it reached it (6.98:1, not 7.0:1).
 */
export const formatContrastRatio = (contrastRatio: number) => `${(Math.floor(contrastRatio * 100) / 100).toFixed(2)}:1`;
