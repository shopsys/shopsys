import { getLinkClassName } from 'components/Basic/Link/linkUtils';
import { TypeSimpleNotBlogArticleFragment } from 'graphql/requests/articlesInterface/articles/fragments/SimpleNotBlogArticleFragment.generated';
import { useArticlesQuery } from 'graphql/requests/articlesInterface/articles/queries/ArticlesQuery.generated';
import { TypeArticlePlacementTypeEnum } from 'graphql/types';
import { twJoin } from 'tailwind-merge';
import { FooterArticle } from 'types/footerArticle';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

// a muted footer link darkens to the footer text on hover, in both footer themes
export const FOOTER_LINK_COLOR_CLASS_NAME =
    'text-footer-foreground-less hover:text-footer-foreground active:text-footer-foreground';

// the article links in the columns and the links in the bottom row respond to hover by the color only: under the
// column titles they read as links even when not underlined, and the muted gray is light enough for a clear change
export const FOOTER_LINK_CLASS_NAME = twMergeCustom(
    getLinkClassName({ variant: 'navigation' }),
    FOOTER_LINK_COLOR_CLASS_NAME,
    'no-underline transition-colors hover:no-underline',
);

// the gaps between the columns grow with the width of the screen; the subgrid of the help row repeats them, its own gap
// would apply otherwise
const FOOTER_COLUMN_GAP_CLASS_NAME = 'lg:gap-x-8 vl:gap-x-12 xxl:gap-x-16';

// from the lg breakpoint the help row and the article columns share four columns
export const FOOTER_GRID_CLASS_NAME = twJoin('flex flex-col lg:grid lg:grid-cols-4', FOOTER_COLUMN_GAP_CLASS_NAME);

// the row over the article columns that says where to get help. From the xl breakpoint the title is over the first
// two columns, the phone in the third column and the e-mail in the last one
export const FOOTER_HELP_CLASS_NAMES = {
    help: twJoin(
        'flex flex-col gap-y-4 border-footer-border pb-8 lg:col-span-full lg:grid lg:grid-cols-subgrid lg:items-center lg:gap-y-5 lg:border-b lg:pb-9',
        FOOTER_COLUMN_GAP_CLASS_NAME,
    ),
    title: 'lg:col-span-full xl:col-span-2',
    phone: 'lg:col-span-2 xl:col-[3/-2]',
    email: 'lg:col-span-2 xl:col-[-2/-1]',
};

// the title and the text of the help row
export const FOOTER_SECTION_TITLE_CLASS_NAME = 'text-2xl text-footer-foreground leading-8';

export const FOOTER_SECTION_TEXT_CLASS_NAME = 'mt-1 text-footer-foreground-less text-sm leading-5.5';

// the phone and the e-mail stay side by side until they no longer fit, on the narrowest phones one is under the other;
// from the lg breakpoint they are placed in the columns of the grid
export const FOOTER_HELP_CONTACTS_CLASS_NAME = 'flex flex-wrap gap-x-5 gap-y-4 md:gap-x-8 lg:contents';

// the link of the contact is stretched over it (see `FooterHelp`), so the contact is its positioned hover group
export const FOOTER_HELP_CONTACT_CLASS_NAME = 'group relative flex items-start gap-2.5 md:gap-3.5';

export const FOOTER_NAVIGATION_CLASS_NAME = 'flex flex-col lg:col-span-4 lg:grid lg:grid-cols-subgrid lg:pt-10';

// the newsletter band above the footer: the title, the text and the form under each other in the middle of the band.
// The band does not follow the columns of the footer, so its content keeps a comfortable width on a wide screen
export const FOOTER_NEWSLETTER_CLASS_NAME = 'relative flex flex-col items-center py-10 text-center lg:py-14 vl:py-16';

export const FOOTER_NEWSLETTER_TITLE_CLASS_NAME =
    'text-balance text-2xl text-footer-foreground leading-8 md:text-3xl md:leading-9 vl:text-4xl vl:leading-11';

export const FOOTER_NEWSLETTER_TEXT_CLASS_NAME =
    'mt-2 max-w-140 text-pretty text-footer-foreground-less text-md leading-6 vl:mt-3 vl:text-lg vl:leading-7';

// the band centres its title and text, the form with its error and the consent under it reads from the left
export const FOOTER_NEWSLETTER_FORM_CLASS_NAME = 'mt-6 w-full max-w-140 text-left vl:mt-8';

export const FOOTER_COLUMN_CLASS_NAME = 'hidden lg:flex lg:flex-col lg:gap-3.5';

export const FOOTER_COLUMN_TITLE_CLASS_NAME = 'font-heading text-footer-foreground text-md leading-6';

export const FOOTER_COLUMN_LINK_CLASS_NAME = twMergeCustom(FOOTER_LINK_CLASS_NAME, 'block text-sm leading-5.5');

// below the lg breakpoint the article columns are accordions
export const FOOTER_ACCORDION_CLASS_NAME = 'border-footer-border border-t py-4 last:border-b lg:hidden';

export const FOOTER_ACCORDION_TITLE_CLASS_NAME = 'font-heading font-secondary text-base';

// the carriers on the left and the social networks on the right; on a phone they are centred like the bottom bar.
// From the lg breakpoint a line divides them from the article columns, on a phone the last accordion already ends
// with one
export const FOOTER_EXTRAS_CLASS_NAME =
    'mt-8 mb-7 flex flex-col items-center gap-4 border-footer-border lg:mt-10 lg:mb-8 lg:flex-row lg:flex-wrap lg:justify-between lg:gap-x-8 lg:border-t lg:pt-8';

export const FOOTER_CARRIERS_CLASS_NAME = 'flex flex-wrap justify-center gap-2 lg:justify-start';

// the muted text of the footer: the notes under the contacts and the bottom bar
export const FOOTER_MUTED_TEXT_CLASS_NAME = 'text-footer-foreground-less text-sm leading-5';

export const useFooterArticles = () => {
    const { t } = useTranslation();
    const [{ data: articlesData }] = useArticlesQuery({
        variables: {
            placement: [
                TypeArticlePlacementTypeEnum.Footer1,
                TypeArticlePlacementTypeEnum.Footer2,
                TypeArticlePlacementTypeEnum.Footer3,
                TypeArticlePlacementTypeEnum.Footer4,
            ],
            first: 100,
        },
    });

    const footerArticles: FooterArticle[] = [
        {
            key: 'about-cc',
            title: t('About Shopsys'),
            items: filterArticlesByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer1),
        },
        {
            key: 'shopping',
            title: t('Shopping'),
            items: filterArticlesByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer2),
        },
        {
            key: 'after-purchase',
            title: t('After purchase'),
            items: filterArticlesByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer3),
        },
        {
            key: 'stores',
            title: t('Stores'),
            items: filterArticlesByPlacement(articlesData?.articles.edges, TypeArticlePlacementTypeEnum.Footer4),
        },
    ];

    return footerArticles;
};

const filterArticlesByPlacement = (
    array: ({ node: TypeSimpleNotBlogArticleFragment | null } | null)[] | undefined | null,
    placement: TypeArticlePlacementTypeEnum,
): TypeSimpleNotBlogArticleFragment[] =>
    array?.reduce(
        (prev, current) => (current?.node?.placement === placement ? [...prev, current.node] : prev),
        [] as TypeSimpleNotBlogArticleFragment[],
    ) ?? [];
