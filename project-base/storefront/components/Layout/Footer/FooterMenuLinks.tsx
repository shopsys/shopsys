import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { FooterLink } from 'types/footerArticle';

export const FooterMenuLinks: FC<{ items: FooterLink[] }> = ({ items }) => (
    <>
        {items.map(({ key, name, external, ...link }) => (
            <li key={key}>
                <ExtendedNextLink
                    {...link}
                    className="font-secondary text-footer-foreground hover:text-footer-foreground block text-sm font-semibold tracking-wider no-underline hover:underline"
                    rel={external ? 'nofollow noreferrer noopener' : undefined}
                    target={external ? '_blank' : undefined}
                >
                    {name}
                </ExtendedNextLink>
            </li>
        ))}
    </>
);
