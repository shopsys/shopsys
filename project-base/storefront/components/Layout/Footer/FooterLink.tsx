import { ExtendedNextLink, ExtendedNextLinkProps } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { getLinkClassName } from 'components/Basic/Link/linkUtils';
import { twMergeCustom } from 'utils/twMerge';

/**
 * A muted link of the footer, which answers hover by the color only, so it works in both footer themes.
 */
export const FooterLink: FC<ExtendedNextLinkProps> = ({ className, ...linkProps }) => (
    <ExtendedNextLink
        className={twMergeCustom(
            getLinkClassName({ variant: 'navigation' }),
            'text-footer-foreground-less no-underline transition-colors hover:text-footer-foreground hover:no-underline active:text-footer-foreground',
            className,
        )}
        {...linkProps}
    />
);
