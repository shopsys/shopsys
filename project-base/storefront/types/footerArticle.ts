import type { ExtendedNextLinkProps } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';

export type FooterLink = Pick<ExtendedNextLinkProps, 'href' | 'type' | 'skeletonType'> & {
    key: string;
    name: string;
    external?: boolean;
};

export type FooterArticle = {
    key: string;
    title: string;
    items: FooterLink[];
};
