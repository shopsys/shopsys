import { twJoin } from 'tailwind-merge';

const OPENING_PART_CLASS_NAME = 'transform-view motion-safe:duration-250 motion-safe:ease-out';

/**
 * The envelope of the e-mail contact, the same as `MailIcon` while closed. When the contact (the `group`) is hovered, it
 * opens: the flap unfolds up from the top corners and the top edge fades away, so it ends as the common open envelope
 * (the flap up, the inner fold down).
 */
export const FooterHelpMailIcon: FC = ({ className }) => (
    <svg aria-hidden className={className} fill="none" viewBox="0 0 24 24">
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
            <path d="M3 6.8V17C3 18.1 3.9 19 5 19H19C20.1 19 21 18.1 21 17V6.8" />
            <path d="M3 6.8C3 7.4 3.3 7.9 3.8 8.3L9.8 12.4C11.2 13.3 12.9 13.3 14.3 12.4L20.3 8.4C20.7 7.9 21 7.4 21 6.8" />
            <path d="M3.588 18.4121L9.682 12.3181M14.36 12.3601L20.412 18.4121" />
            <path
                className={twJoin(OPENING_PART_CLASS_NAME, 'group-hover:opacity-0 motion-safe:transition-opacity')}
                d="M3 6.8C3 5.8 3.8 5 4.8 5H19.2C20.2 5 21 5.8 21 6.8"
            />
            <path
                className={twJoin(
                    OPENING_PART_CLASS_NAME,
                    'origin-[12px_6.8px] scale-y-0 opacity-0 group-hover:scale-y-100 group-hover:opacity-100 motion-safe:transition-[scale,opacity]',
                )}
                d="M3 6.8L10.6 1.3C11.4 0.7 12.6 0.7 13.4 1.3L21 6.8"
            />
        </g>
    </svg>
);
