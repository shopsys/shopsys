import { getPublicConfig } from 'envConfig';
import { getImageProps } from 'next/image';

type HtmlWithResponsiveImagesOptions = {
    areImagesLazy?: boolean;
    isPageWideContent?: boolean;
};

// matches all tags, so that a text looking like an image in an attribute of another tag is not changed
// a tag with another `<` outside of quotes is skipped, otherwise each unclosed tag would be searched up to the end
const HTML_TAG_REGEX = /<[a-z](?:"[^"]*"|'[^']*'|[^'"<>])*>/gi;
const IMAGE_TAG_START_REGEX = /^<img\b/i;
// the size of an image in columns, next to a text or in a flex container depends on its natural size, a text with any of
// them is treated as a whole, because the container of a particular image is not known without parsing the HTML
const NATURAL_SIZE_LAYOUT_REGEX =
    /\s(?:class=["'](?:[^"']*\s)?(?:row|gjs-text-with-image)[\s"']|style=(?:"[^"]*|'[^']*)display\s*:\s*(?:inline-)?flex)/i;
const RESIZABLE_IMAGE_PATH_REGEX = /\/content(?:-test)?\/(?:wysiwyg|images)\//i;
const RESIZABLE_IMAGE_EXTENSION_REGEX = /\.(?:jpe?g|png|webp)$/i;

const CONTENT_MAX_WIDTH = 840;
const FULL_WIDTH_CONTENT_MEDIA = '(max-width: 1239px)';
const SMALL_IMAGE_MAX_WIDTH = 480;
const SINGLE_VARIANT_MAX_WIDTH = 1440;
// a text as wide as the page is wider than the variant above on large screens
const PAGE_WIDE_SINGLE_VARIANT_MAX_WIDTH = 1920;

// skips the values in quotes as a whole, so that an attribute is not read from a text in the value of another one
const getAttribute = (imageTag: string, name: string): string | undefined => {
    const precedingAttributes = `(?:"[^"]*"|'[^']*'|[^'"])*?`;
    const attributeRegex = new RegExp(`^${precedingAttributes}\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
    const match = attributeRegex.exec(imageTag);

    return match?.[1] ?? match?.[2];
};

const hasAttribute = (imageTag: string, name: string): boolean => getAttribute(imageTag, name) !== undefined;

const getPixels = (value: string | undefined): number | undefined => {
    const pixels = Number(/^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/i.exec(value ?? '')?.[1]);

    return pixels > 0 ? Math.round(pixels) : undefined;
};

const getStyleProperty = (imageTag: string, name: string): string | undefined =>
    new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;!]+)`, 'i').exec(getAttribute(imageTag, 'style') ?? '')?.[1];

// a relative width is unknown, for example in a table it depends on the natural size of the image
const getDisplayedWidth = (imageTag: string): number | undefined =>
    getPixels(getStyleProperty(imageTag, 'width') ?? getAttribute(imageTag, 'width'));

// the browser reserves space for an image by these attributes, the editor may save its dimensions only in `style`
const getDimensionAttributes = (imageTag: string): Record<string, string | undefined> => {
    const width = getPixels(getStyleProperty(imageTag, 'width'));
    const height = getPixels(getStyleProperty(imageTag, 'height'));
    const hasDimensionAttribute = hasAttribute(imageTag, 'width') || hasAttribute(imageTag, 'height');

    if (!width || !height || hasDimensionAttribute) {
        return {};
    }

    return { width: String(width), height: String(height) };
};

const isResizableImage = (src: string): boolean => {
    const { cdnDomain, domains } = getPublicConfig();
    const storefrontUrls = domains.map(({ url }) => url);
    const ownHosts = [...storefrontUrls, cdnDomain].filter(Boolean).map((url) => new URL(url).host);

    try {
        const { host, pathname, search } = new URL(src, storefrontUrls[0]);
        const isResizableFile =
            RESIZABLE_IMAGE_PATH_REGEX.test(pathname) && RESIZABLE_IMAGE_EXTENSION_REGEX.test(pathname);

        return search === '' && ownHosts.includes(host) && isResizableFile;
    } catch {
        return false;
    }
};

// up to `SMALL_IMAGE_MAX_WIDTH` the candidates differ in pixel density, `sizes` would offer only the larger ones
const getSizes = (width: number, isPageWideContent: boolean): string | undefined => {
    if (width <= SMALL_IMAGE_MAX_WIDTH) {
        return undefined;
    }

    return width > CONTENT_MAX_WIDTH && !isPageWideContent
        ? `${FULL_WIDTH_CONTENT_MEDIA} 100vw, ${CONTENT_MAX_WIDTH}px`
        : `(max-width: ${width}px) 100vw, ${width}px`;
};

const getResponsiveAttributes = (
    src: string,
    width: number | undefined,
    isNaturalSizeUsed: boolean,
    isPageWideContent: boolean,
): Record<string, string | undefined> => {
    const encodedSrc = src.trim().replaceAll(' ', '%20');
    const getResizedImageUrl = (resizedWidth: number) => `${encodedSrc}?width=${resizedWidth}`;

    // `srcset` with several candidates changes the natural size of an image, so an image displayed by its natural size
    // gets a single one, sharp also on screens with the double density
    if (!width || isNaturalSizeUsed) {
        const maxWidth = isPageWideContent ? PAGE_WIDE_SINGLE_VARIANT_MAX_WIDTH : SINGLE_VARIANT_MAX_WIDTH;
        const doubleWidth = width ? width * 2 : maxWidth;

        return { srcset: getResizedImageUrl(Math.min(doubleWidth, maxWidth)) };
    }

    const sizes = getSizes(width, isPageWideContent);
    const { srcSet } = getImageProps({
        alt: '',
        // only the width affects the generated `srcset`
        height: width,
        loader: ({ width: resizedWidth }) => getResizedImageUrl(resizedWidth),
        sizes,
        src: encodedSrc,
        width,
    }).props;

    return { srcset: srcSet, sizes };
};

const addMissingAttributes = (imageTag: string, attributes: Record<string, string | undefined>): string => {
    const missingAttributes = Object.entries(attributes)
        .filter(([name, value]) => value !== undefined && !hasAttribute(imageTag, name))
        .map(([name, value]) => ` ${name}="${value?.replaceAll('"', '&quot;')}"`)
        .join('');

    return imageTag.replace(/^<img/i, (tagStart) => `${tagStart}${missingAttributes}`);
};

/**
 * Editors save images with the URL of the original file. The browser gets smaller variants in `srcset`, `src` keeps the
 * original, because resized images are disallowed for crawlers in robots.txt.
 */
export const getHtmlWithResponsiveImages = (
    html: string,
    { areImagesLazy = false, isPageWideContent = false }: HtmlWithResponsiveImagesOptions = {},
): string => {
    const isNaturalSizeUsed = NATURAL_SIZE_LAYOUT_REGEX.test(html);

    const addResponsiveAttributes = (imageTag: string): string => {
        const src = getAttribute(imageTag, 'src');
        const lazyAttributes = { loading: areImagesLazy ? 'lazy' : undefined };

        if (!src || !isResizableImage(src) || hasAttribute(imageTag, 'srcset')) {
            return addMissingAttributes(imageTag, lazyAttributes);
        }

        return addMissingAttributes(imageTag, {
            ...lazyAttributes,
            ...getResponsiveAttributes(src, getDisplayedWidth(imageTag), isNaturalSizeUsed, isPageWideContent),
            ...getDimensionAttributes(imageTag),
        });
    };

    return html.replace(HTML_TAG_REGEX, (tag) =>
        IMAGE_TAG_START_REGEX.test(tag) ? addResponsiveAttributes(tag) : tag,
    );
};
