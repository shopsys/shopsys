import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { AnimatePresence } from 'framer-motion';
import { TypeSimpleNotBlogArticleFragment } from 'graphql/requests/articlesInterface/articles/fragments/SimpleNotBlogArticleFragment.generated';
import { Fragment, useId, useState } from 'react';
import { FooterArticle } from 'types/footerArticle';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { FooterLink } from './FooterLink';

type FooterMenuProps = {
    footerArticles: FooterArticle[];
};

/**
 * The article columns, from the lg breakpoint in the four columns of the footer grid, below it as accordions.
 */
export const FooterMenu: FC<FooterMenuProps> = ({ footerArticles }) => {
    const { t } = useTranslation();

    return (
        <nav
            aria-label={t('Footer navigation', { ns: 'accessibility' })}
            className="flex flex-col lg:col-span-4 lg:grid lg:grid-cols-subgrid lg:pt-10"
        >
            {footerArticles.map(({ key, title, items }) => (
                <Fragment key={key}>
                    <div className="hidden lg:flex lg:flex-col lg:gap-3.5">
                        <span className="font-heading font-secondary text-footer-foreground text-md leading-6">
                            {title}
                        </span>

                        <FooterArticleLinks articles={items} className="flex flex-col gap-2.5" />
                    </div>

                    <FooterMenuAccordion articles={items} title={title} />
                </Fragment>
            ))}
        </nav>
    );
};

type FooterMenuAccordionProps = {
    title: string;
    articles: TypeSimpleNotBlogArticleFragment[];
};

const FooterMenuAccordion: FC<FooterMenuAccordionProps> = ({ title, articles }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const contentId = useId();

    const toggleExpanded = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <div className="border-footer-border border-t py-4 last:border-b lg:hidden">
            <button
                aria-controls={contentId}
                aria-expanded={isExpanded}
                className="text-footer-foreground flex w-full cursor-pointer items-center justify-between"
                type="button"
                onClick={toggleExpanded}
            >
                <span className="font-heading font-secondary text-base">{title}</span>

                <ArrowIcon
                    className={twMergeCustom(
                        'text-footer-icon size-6 rotate-0 transition-transform',
                        isExpanded && 'rotate-180',
                    )}
                />
            </button>

            <div id={contentId}>
                <AnimatePresence initial={false}>
                    {isExpanded && (
                        <AnimateCollapseDiv className="block!" keyName={`footer-menu-${title}`}>
                            <FooterArticleLinks articles={articles} className="space-y-4 pt-4" />
                        </AnimateCollapseDiv>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

type FooterArticleLinksProps = {
    articles: TypeSimpleNotBlogArticleFragment[];
};

const FooterArticleLinks: FC<FooterArticleLinksProps> = ({ articles, className }) => (
    <ul className={className}>
        {articles.map((article) => (
            <li key={article.uuid}>
                <FooterArticleLink article={article} />
            </li>
        ))}
    </ul>
);

const FooterArticleLink: FC<{ article: TypeSimpleNotBlogArticleFragment }> = ({ article }) => {
    // ArticleLink can point to any URL (product, category, external site, ...), so it must not be
    // routed as an article detail page and has to go through the friendly URL resolution instead
    const isArticleSite = article.__typename === 'ArticleSite';

    return (
        <FooterLink
            className="block text-sm leading-5.5"
            href={isArticleSite ? article.slug : article.url}
            rel={article.external ? 'nofollow noreferrer noopener' : undefined}
            skeletonType={isArticleSite ? 'article' : undefined}
            target={article.external ? '_blank' : undefined}
            type={isArticleSite ? 'article' : undefined}
        >
            {article.name}
        </FooterLink>
    );
};
