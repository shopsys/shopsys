import { twJoin } from 'tailwind-merge';

type AutocompleteColumnsProps = {
    leftColumn: React.ReactNode;
    rightColumn: React.ReactNode;
    /**
     * Where a phone, which shows the columns one under another, puts the right one, so the keyboard does not cover
     * what matters. The order of the document, which the arrow keys and screen readers follow, stays the same.
     * - `afterFirstSection`: products follow the first section of the left column
     * - `unwrapped`: the items of the right column are ordered on their own, after the left column unless they say
     *   otherwise (e.g. the message about no products goes first with `order-first`)
     */
    rightColumnOnPhone: 'afterFirstSection' | 'unwrapped';
};

/**
 * Categories, brands and articles on the left and products on the right from the desktop up, one under another on a
 * phone. Without the left column the right one takes the whole width; without the right column the left one keeps
 * its width and only loses the divider.
 */
export const AutocompleteColumns: FC<AutocompleteColumnsProps> = ({ leftColumn, rightColumn, rightColumnOnPhone }) => {
    const isRightColumnAfterFirstSection = rightColumnOnPhone === 'afterFirstSection';

    return (
        <div
            className={twJoin('vl:flex-row vl:gap-0 flex flex-col', isRightColumnAfterFirstSection ? 'gap-4' : 'gap-5')}
        >
            <div
                className={twJoin(
                    'peer border-border-less vl:flex vl:w-2/5 vl:shrink-0 vl:border-r vl:pr-6 flex-col gap-4 empty:hidden',
                    'vl:has-[+:empty]:border-r-0',
                    isRightColumnAfterFirstSection
                        ? 'vl:[&>*:not(:first-child)]:order-none contents [&>*:not(:first-child)]:order-2'
                        : 'flex',
                )}
            >
                {leftColumn}
            </div>

            <div
                className={twJoin(
                    'vl:flex vl:pl-6 vl:peer-empty:pl-0 min-w-0 flex-1 flex-col empty:hidden',
                    isRightColumnAfterFirstSection ? 'vl:order-none order-1 flex' : 'contents',
                )}
            >
                {rightColumn}
            </div>
        </div>
    );
};
