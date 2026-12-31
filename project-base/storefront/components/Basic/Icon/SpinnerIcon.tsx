import { twMergeCustom } from 'utils/twMerge';

// the whole icon rotates with CSS, which the browser runs off the main thread, so the spinner keeps turning while
// the page is busy loading, and it stands still when the user asks for reduced motion; the arc keeps a thin 2px stroke
// at every size, so a large spinner stays light
export const SpinnerIcon: SvgFC = ({ className, ...props }) => (
    <svg
        {...props}
        className={twMergeCustom('motion-safe:animate-spin', className)}
        fill="none"
        viewBox="0 0 32 32"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M16 2 A14 14 0 0 1 30 16"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
        />
    </svg>
);
