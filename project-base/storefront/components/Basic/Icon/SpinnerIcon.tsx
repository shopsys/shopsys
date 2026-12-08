import { twMergeCustom } from 'utils/twMerge';

// the whole icon rotates with CSS, which the browser runs off the main thread, so the spinner keeps turning while
// the page is busy loading, and it stands still when the user asks for reduced motion
export const SpinnerIcon: SvgFC = ({ className, ...props }) => (
    <svg
        {...props}
        className={twMergeCustom('motion-safe:animate-spin', className)}
        fill="currentColor"
        viewBox="0 0 32 32"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M16 0 A16 16 0 0 0 16 32 A16 16 0 0 0 16 0 M16 4 A12 12 0 0 1 16 28 A12 12 0 0 1 16 4" opacity=".25" />
        <path d="M16 0 A16 16 0 0 1 32 16 L28 16 A12 12 0 0 0 16 4z" />
    </svg>
);
