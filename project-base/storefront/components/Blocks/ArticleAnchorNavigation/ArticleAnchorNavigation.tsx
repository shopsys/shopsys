import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { ArticleAnchorNavigationIndicator } from 'components/Blocks/ArticleAnchorNavigation/ArticleAnchorNavigationIndicator';
import { useActiveArticleHeading } from 'components/Blocks/ArticleAnchorNavigation/useActiveArticleHeading';
import { IconButton } from 'components/Forms/Button/IconButton';
import { TIDs } from 'cypress/tids';
import { type MouseEvent, useEffect, useRef, useState } from 'react';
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
            data-tid={`${TIDs.blog_article_anchor_navigation_link_}${href.slice(1)}`}
            href={href}
            aria-current={isActive ? 'location' : undefined}
            className={twMergeCustom(
                'block rounded-none py-2 pl-4 text-sm text-text-less no-underline transition-colors hover:text-text-default hover:no-underline',
                isActive && 'text-link-default hover:text-link-default',
            )}
            onClick={onClick}
        >
            {title}
        </a>
    </li>
);

export const ArticleAnchorNavigation: FC<ArticleAnchorNavigationProps> = ({ headings }) => {
    const { t } = useTranslation();
    const { activeHeadingId, activateHeading } = useActiveArticleHeading(headings.map((heading) => heading.id));
    const [isBackToTopVisible, setIsBackToTopVisible] = useState(false);
    const headingListRef = useRef<HTMLUListElement>(null);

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

        activateHeading(headingId);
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
        activateHeading(ARTICLE_INTRODUCTION_ANCHOR_ID);
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <>
            <nav
                aria-label={t('Article content')}
                className="flex flex-col gap-3"
                data-tid={TIDs.blog_article_anchor_navigation}
            >
                <p className="font-semibold">{t('Article content')}</p>

                <ul
                    ref={headingListRef}
                    className="relative flex flex-col before:absolute before:inset-y-0 before:left-px before:w-px before:rounded-full before:bg-border-less"
                >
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
                    <ArticleAnchorNavigationIndicator activeHeadingId={activeHeadingId} listRef={headingListRef} />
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
