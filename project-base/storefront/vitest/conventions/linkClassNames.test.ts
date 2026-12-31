import { describe, expect, test } from 'vitest';
import { findClassNames, getUtility } from './classNames';

/**
 * Text links and text actions get their look from `Link`, `TextButton` (or `getLinkClassName`), so the underline
 * and hover rules stay the same everywhere. This test stops new hand-written link styles: a class that underlines
 * text or uses a link color outside the shared components has to go through them instead.
 * Cards are not text links and never get an underline. `no-underline` resets stay allowed.
 */
const HAND_WRITTEN_LINK_UTILITY = /^(?:underline|text-link-[a-z-]+)$/;

const isHandWrittenLinkClass = (token: string) => HAND_WRITTEN_LINK_UTILITY.test(getUtility(token));

const SHARED_LINK_COMPONENT_PATHS = [
    'components/Basic/Link/',
    'components/Basic/TextButton/',
    'components/Forms/Button/',
    'components/Pages/Styleguide/',
];

/**
 * Files allowed to style their links by hand, grouped by why. A component with a good reason for its own link look
 * (a menu, a selected state, a developer tool) is added here; everything else uses `Link` / `TextButton`.
 */
const OWN_LINK_STYLE_PATHS = new Set([
    // header: the main menu takes its colors from the header theme, a disabled item keeps the inverted link color
    'components/Layout/Header/Navigation/NavigationItem.tsx',
    'components/Layout/Header/Navigation/NavigationPlaceholder.tsx',

    // own interactive families with a selected state: sorting tabs, blog category pills, calendar days, accordions
    'components/Blocks/BlogSignpost/BlogSignpostCategoryLink.tsx',
    'components/Blocks/CartSteps/CartStep.tsx',
    'components/Blocks/Product/ProductsList/ProductListViewModeToggle.tsx',
    'components/Blocks/PromoCode/PromoCode.tsx',
    'components/Blocks/SortingBar/SortingBarTabs.tsx',
    'components/Forms/DatePicker/datePickerUtils.ts',
    'components/Pages/ProductDetail/ProductDetailGallery/ProductDetailGalleryThumbnails.tsx',

    // availability keeps its status color; a row link (a product image with its name) underlines only the name
    'components/Blocks/Popup/AddToCartPopup.tsx',
    'components/Blocks/Product/ProductAvailability.tsx',
    'components/Blocks/ProductReviews/ProductListReviewsSummaryLink.tsx',
    'components/Blocks/ProductReviews/ProductReviewItem.tsx',
    'components/Forms/Dropzone/DropzoneControlled.tsx',
    'components/Layout/Header/Cart/CartInHeaderListItem.tsx',
    'components/Pages/Cart/CartList/CartListItem.tsx',

    // waiting for a design decision: the label of a choice reacts to hover like a link
    'components/Forms/Lib/LabelWrapper.tsx',

    // developer tools, not part of the shop
    'components/Basic/CopyTextBlock/CopyTextBlock.tsx',
    'components/Basic/SymfonyDebugToolbar/SymfonyDebugToolbarRequestsTable.tsx',
    'components/Blocks/IgnoredErrorsManager/IgnoredErrorsManager.tsx',
]);

const getHandWrittenLinkClassCounts = (): Record<string, number> =>
    Object.fromEntries(
        Object.entries(findClassNames('components', isHandWrittenLinkClass))
            .filter(([path]) => !SHARED_LINK_COMPONENT_PATHS.some((sharedPath) => path.startsWith(sharedPath)))
            .map(([path, classNames]) => [path, classNames.length]),
    );

describe('link class names', () => {
    test('new text links use Link or TextButton instead of hand-written link classes', () => {
        const filesWithHandWrittenClasses = Object.entries(getHandWrittenLinkClassCounts())
            .filter(([path]) => !OWN_LINK_STYLE_PATHS.has(path))
            .map(([path, count]) => `${path}: ${count}`);

        expect(
            filesWithHandWrittenClasses,
            'Style text links with Link (variant, tone) or TextButton, or add the file to OWN_LINK_STYLE_PATHS with a reason',
        ).toEqual([]);
    });

    test('every file allowed to style its links by hand still does so', () => {
        const handWrittenLinkClassCounts = getHandWrittenLinkClassCounts();
        const staleAllowedPaths = Array.from(OWN_LINK_STYLE_PATHS).filter(
            (path) => !(path in handWrittenLinkClassCounts),
        );

        expect(staleAllowedPaths, 'Remove these files from OWN_LINK_STYLE_PATHS').toEqual([]);
    });

    // Variant chains are joined at runtime, so Tailwind does not generate CSS for these test-only class names.
    test.each([
        'underline',
        'hover:underline',
        ['lg', 'hover', 'underline'].join(':'),
        ['group-hover/title', 'underline'].join(':'),
        ['[&>a]', 'underline'].join(':'),
    ])('recognizes %s as a hand-written link class', (token) => {
        expect(isHandWrittenLinkClass(token)).toBe(true);
        expect(isHandWrittenLinkClass(`${token}!`)).toBe(true);
    });

    test.each(['no-underline', 'hover:no-underline', 'underline-offset-2', 'text-link'])(
        'does not report %s',
        (token) => {
            expect(isHandWrittenLinkClass(token)).toBe(false);
        },
    );
});
