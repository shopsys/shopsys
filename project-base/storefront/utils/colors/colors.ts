type RgbColor = {
    r: number;
    g: number;
    b: number;
};

const getRGBFromColorString = (colorString: string): RgbColor | null => {
    const color = colorString.trim().replace(/^#/, '');

    if (/^[\da-f]{6}$/i.test(color)) {
        return {
            r: parseInt(color.slice(0, 2), 16),
            g: parseInt(color.slice(2, 4), 16),
            b: parseInt(color.slice(4, 6), 16),
        };
    }

    const rgbMatch = colorString.match(/rgba?\(([^)]+)\)/i);

    if (rgbMatch === null) {
        return null;
    }

    const [r, g, b] = rgbMatch[1]
        .split(/[,\s/]+/)
        .filter(Boolean)
        .slice(0, 3)
        .map(Number);

    if ([r, g, b].some((channel) => !Number.isFinite(channel))) {
        return null;
    }

    return {
        r,
        g,
        b,
    };
};

export const getRGBColorString = (hex: string, opacity: number) => {
    const { r, g, b } = getRGBFromColorString(hex) ?? { r: 0, g: 0, b: 0 };

    return `rgb(${r} ${g} ${b} / ${opacity})`;
};

const getRelativeLuminance = ({ r, g, b }: RgbColor): number => {
    const [red, green, blue] = [r, g, b].map((channel) => {
        const normalizedChannel = channel / 255;

        return normalizedChannel <= 0.03928 ? normalizedChannel / 12.92 : ((normalizedChannel + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const getContrastRatio = (color1: RgbColor, color2: RgbColor): number => {
    const color1Luminance = getRelativeLuminance(color1);
    const color2Luminance = getRelativeLuminance(color2);
    const lighter = Math.max(color1Luminance, color2Luminance);
    const darker = Math.min(color1Luminance, color2Luminance);

    return (lighter + 0.05) / (darker + 0.05);
};

const defaultTextColor = { r: 37, g: 40, b: 61 };
const invertedTextColor = { r: 255, g: 255, b: 255 };

export const getYIQContrastTextColor = (colorString: string) => {
    const color = getRGBFromColorString(colorString);

    if (color === null) {
        return 'text-text-inverted';
    }

    return getContrastRatio(color, defaultTextColor) >= getContrastRatio(color, invertedTextColor)
        ? 'text-base-black'
        : 'text-text-inverted';
};

const MIN_TEXT_CONTRAST = 4.5;

// the translucent white fills of the inverted button at rest, hovered and active (--color-button-inverted-bg-*):
// they lighten the banner under the white text of the button
const INVERTED_BUTTON_FILL_OPACITIES = [0, 0x1f / 255, 0x29 / 255];

const mixColors = (color: RgbColor, overlay: RgbColor, overlayOpacity: number): RgbColor => {
    const mixChannel = (channel: number, overlayChannel: number) =>
        channel * (1 - overlayOpacity) + overlayChannel * overlayOpacity;

    return {
        r: mixChannel(color.r, overlay.r),
        g: mixChannel(color.g, overlay.g),
        b: mixChannel(color.b, overlay.b),
    };
};

// the banner color over the brightest possible photo under light text and over the darkest under dark text
const getWorstCaseBannerColor = (color: RgbColor, opacity: number, lightText: boolean): RgbColor => {
    const photoChannel = lightText ? 255 : 0;

    return mixColors({ r: photoChannel, g: photoChannel, b: photoChannel }, color, opacity);
};

export const needsBannerTextBackdrop = (background: string, opacity: number, lightText: boolean) => {
    const color = getRGBFromColorString(background);
    if (!color) {
        return true;
    }

    return (
        getContrastRatio(
            getWorstCaseBannerColor(color, opacity, lightText),
            lightText ? invertedTextColor : defaultTextColor,
        ) < MIN_TEXT_CONTRAST
    );
};

const isInvertedButtonReadableOnBanner = (background: string, opacity: number) => {
    const color = getRGBFromColorString(background);
    if (!color) {
        return false;
    }

    const bannerColor = getWorstCaseBannerColor(color, opacity, true);
    const isReadableWithFill = (fillOpacity: number) => {
        const buttonColor = mixColors(bannerColor, invertedTextColor, fillOpacity);

        return getContrastRatio(buttonColor, invertedTextColor) >= MIN_TEXT_CONTRAST;
    };

    return INVERTED_BUTTON_FILL_OPACITIES.every(isReadableWithFill);
};

// keep in sync with --color-button-primary-bg-default in styles/theme.css
export const PRIMARY_BUTTON_FILL = '#006cd6';

// the distance of two colors in the RGB cube: 0 for the same color, 441 between black and white; closer fills blend in
const MIN_BUTTON_FILL_DISTANCE = 130;

const averagePhotoColor = { r: 128, g: 128, b: 128 };

const getColorDistance = (color1: RgbColor, color2: RgbColor) =>
    Math.hypot(color1.r - color2.r, color1.g - color2.g, color1.b - color2.b);

const isPrimaryButtonDistinctOnBanner = (background: string, opacity: number) => {
    const color = getRGBFromColorString(background);
    const primaryButtonFill = getRGBFromColorString(PRIMARY_BUTTON_FILL);
    if (!color || !primaryButtonFill) {
        return true;
    }

    const bannerColor = mixColors(averagePhotoColor, color, opacity);

    return getColorDistance(bannerColor, primaryButtonFill) >= MIN_BUTTON_FILL_DISTANCE;
};

/**
 * The white outline stands out on dark banner colors. Where its white text would not be readable, in any state of the
 * button, a solid button takes over: the primary one, or the white one on a banner close to the primary color.
 */
export const getBannerButtonVariant = (background: string, opacity: number) => {
    if (isInvertedButtonReadableOnBanner(background, opacity)) {
        return 'inverted';
    }

    return isPrimaryButtonDistinctOnBanner(background, opacity) ? 'primary' : 'outline';
};
