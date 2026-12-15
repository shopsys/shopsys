// the lid lifts when the button or the link with the can is hovered, tilting up from its left end; it overflows the box
// of the icon while open
export const TrashCanIcon: SvgFC = (props) => (
    <svg {...props} overflow="visible" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
            d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M14 11.5279V16.5279"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M10 11.5279V16.5279"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <g className="transform-view origin-[3.5px_7px] control-hover:-translate-y-px control-hover:-rotate-12 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out">
            <path
                d="M8.5 7V4.5C8.5 3.67157 9.17157 3 10 3H14C14.8284 3 15.5 3.67157 15.5 4.5V7"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M20.5 7H3.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </g>
    </svg>
);
