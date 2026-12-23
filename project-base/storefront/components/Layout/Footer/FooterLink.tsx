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
            'text-footer-foreground-less hover:text-footer-foreground active:text-footer-foreground no-underline transition-colors hover:no-underline',
            className,
        )}
        {...linkProps}
    />
);
