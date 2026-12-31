import { useEffect, useState } from 'react';
import { mobileFirstSizes } from 'utils/mediaQueries';

const COARSE_POINTER_QUERY = '(pointer: coarse)';

type ViewportInfo = {
    width: number;
    breakpointName: string | undefined;
    breakpointMinWidth: number | undefined;
    isCoarsePointer: boolean;
};

const getViewportInfo = (): ViewportInfo => {
    const width = window.innerWidth;
    const matchingBreakpoints = Object.entries(mobileFirstSizes).filter(([, minWidth]) => width >= minWidth);
    const [breakpointName, breakpointMinWidth] = matchingBreakpoints.at(-1) ?? [];

    return {
        width,
        breakpointName,
        breakpointMinWidth,
        isCoarsePointer: window.matchMedia(COARSE_POINTER_QUERY).matches,
    };
};

const getBreakpointHint = ({ breakpointMinWidth, breakpointName }: ViewportInfo) =>
    breakpointName ? `styles from ${breakpointMinWidth} px apply` : 'below every breakpoint';

const getInputHint = ({ isCoarsePointer }: ViewportInfo) => (isCoarsePointer ? 'coarse pointer' : 'fine pointer');

type ViewportValueProps = {
    label: string;
    value: string;
    hint: string;
    isLabelHidden?: boolean;
};

// one chip per value; the hint explains the value on hover and a small screen shows only the values (the labels stay for
// screen readers), so the bar stays one line
const ViewportValue: FC<ViewportValueProps> = ({ hint, isLabelHidden, label, value }) => (
    <div className="bg-background-more flex items-baseline gap-1 rounded-full px-2.5 py-1" title={hint}>
        <dt className={isLabelHidden ? 'sr-only' : 'text-text-less sr-only sm:not-sr-only'}>{label}</dt>
        <dd className="font-semibold whitespace-nowrap tabular-nums">{value}</dd>
    </div>
);

/**
 * Shows the window the styleguide is tested in, so responsive sizes can be compared with the breakpoint they belong to.
 * Resize the window and compare the values with the size tables of the sections.
 */
export const StyleguideViewportInfo: FC = () => {
    const [viewportInfo, setViewportInfo] = useState<ViewportInfo>();

    useEffect(() => {
        const updateViewportInfo = () => setViewportInfo(getViewportInfo());
        const coarsePointerQuery = window.matchMedia(COARSE_POINTER_QUERY);

        updateViewportInfo();
        window.addEventListener('resize', updateViewportInfo);
        coarsePointerQuery.addEventListener('change', updateViewportInfo);

        return () => {
            window.removeEventListener('resize', updateViewportInfo);
            coarsePointerQuery.removeEventListener('change', updateViewportInfo);
        };
    }, []);

    return (
        <section aria-label="Current viewport">
            <dl className="flex items-center gap-1.5 text-xs">
                <ViewportValue
                    isLabelHidden
                    hint="window width"
                    label="Width"
                    value={viewportInfo ? `${viewportInfo.width} px` : '–'}
                />
                <ViewportValue
                    hint={viewportInfo ? getBreakpointHint(viewportInfo) : '–'}
                    label="breakpoint"
                    value={viewportInfo?.breakpointName ?? '–'}
                />
                <ViewportValue
                    hint={viewportInfo ? getInputHint(viewportInfo) : '–'}
                    isLabelHidden
                    label="Input"
                    value={viewportInfo ? (viewportInfo.isCoarsePointer ? 'Touch' : 'Mouse') : '–'}
                />
            </dl>
        </section>
    );
};
