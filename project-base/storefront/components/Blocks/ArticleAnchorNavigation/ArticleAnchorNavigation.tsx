import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { CURRENT_NAVIGATION_LINK_CLASS_NAME, getLinkClassName } from 'components/Basic/Link/linkUtils';
import { IconButton } from 'components/Forms/Button/IconButton';
import { TIDs } from 'cypress/tids';
import { type MouseEvent, useEffect, useState } from 'react';
import { type ArticleHeading } from 'types/articleHeading';
import { ARTICLE_INTRODUCTION_ANCHOR_ID } from 'utils/articleHeadingAnchors';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

type ArticleAnchorNavigationProps = {
    headings: ArticleHeading[];
};

type ArticleAnchorNavigationLinkProps = {
    href: string;
    isActive: boolean;
    title: string;
    onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
};

const ArticleAnchorNavigationLink: FC<ArticleAnchorNavigationLinkProps> = ({ href, isActive, title, onClick }) => (
    <li>
        <a
            aria-current={isActive ? 'true' : undefined}
            data-tid={`${TIDs.blog_article_anchor_navigation_link_}${href.slice(1)}`}
            href={href}
            className={twMergeCustom(
                getLinkClassName({ variant: 'navigation' }),
                'flex items-center gap-1 text-sm',
                isActive && CURRENT_NAVIGATION_LINK_CLASS_NAME,
            )}
            onClick={onClick}
        >
            {isActive && <ArrowIcon className="rotate-90 text-icon-accent transition" />}
            {title}
        </a>
    </li>
);

export const ArticleAnchorNavigation: FC<ArticleAnchorNavigationProps> = ({ headings }) => {
    const { t } = useTranslation();
    const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);
    const [isBackToTopVisible, setIsBackToTopVisible] = useState(false);

    useEffect(() => {
        const updateActiveHeadingFromHash = () => {
            setActiveHeadingId(window.location.hash.slice(1) || ARTICLE_INTRODUCTION_ANCHOR_ID);
        };

        updateActiveHeadingFromHash();
        window.addEventListener('hashchange', updateActiveHeadingFromHash);

        return () => window.removeEventListener('hashchange', updateActiveHeadingFromHash);
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            setIsBackToTopVisible(window.scrollY > 400);
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (!headings.length) {
        return null;
    }

    const scrollToHeading = (headingId: string): boolean => {
        const headingElement = document.getElementById(headingId);

        if (!headingElement) {
            return false;
        }

        setActiveHeadingId(headingId);
        window.history.replaceState(null, '', `#${headingId}`);
        headingElement.scrollIntoView({ behavior: 'smooth', block: 'start' });

        return true;
    };

    const handleAnchorLinkClick = (headingId: string) => (event: MouseEvent<HTMLAnchorElement>) => {
        if (scrollToHeading(headingId)) {
            event.preventDefault();
        }
    };

    const handleBackToTopClick = () => {
        setActiveHeadingId(ARTICLE_INTRODUCTION_ANCHOR_ID);
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <>
            <nav
                aria-label={t('Article content')}
                className="flex flex-col gap-2.5"
                data-tid={TIDs.blog_article_anchor_navigation}
            >
                <p className="font-semibold">{t('Article content')}</p>

                <ul className="flex flex-col gap-2.5 rounded-card bg-background-more p-5">
                    <ArticleAnchorNavigationLink
                        href={`#${ARTICLE_INTRODUCTION_ANCHOR_ID}`}
                        isActive={activeHeadingId === ARTICLE_INTRODUCTION_ANCHOR_ID}
                        title={t('Introduction')}
                        onClick={handleAnchorLinkClick(ARTICLE_INTRODUCTION_ANCHOR_ID)}
                    />

                    {headings.map((heading) => (
                        <ArticleAnchorNavigationLink
                            key={heading.id}
                            href={`#${heading.id}`}
                            isActive={activeHeadingId === heading.id}
                            title={heading.title}
                            onClick={handleAnchorLinkClick(heading.id)}
                        />
                    ))}
                </ul>
            </nav>

            {isBackToTopVisible && (
                <IconButton
                    Icon={ArrowIcon}
                    className="fixed right-5 bottom-[calc(5rem+env(safe-area-inset-bottom))] vl:bottom-5 z-floatingAction xl:hidden"
                    iconClassName="rotate-180"
                    size="large"
                    title={t('Back to top')}
                    onClick={handleBackToTopClick}
                />
            )}
        </>
    );
};
