import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { ArticleAnchorNavigationIndicator } from 'components/Blocks/ArticleAnchorNavigation/ArticleAnchorNavigationIndicator';
import { useActiveArticleHeading } from 'components/Blocks/ArticleAnchorNavigation/useActiveArticleHeading';
import { useActiveArticleLinkInView } from 'components/Blocks/ArticleAnchorNavigation/useActiveArticleLinkInView';
import { Button } from 'components/Forms/Button/Button';
import { IconButton } from 'components/Forms/Button/IconButton';
import { TIDs } from 'cypress/tids';
import { type MouseEvent, type RefObject, useEffect, useId, useRef, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { type ArticleHeading } from 'types/articleHeading';
import { ARTICLE_INTRODUCTION_ANCHOR_ID } from 'utils/articleHeadingAnchors';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

type ArticleAnchorNavigationProps = {
    headings: ArticleHeading[];
    scrollContainerRef: RefObject<HTMLElement | null>;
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
                'text-text-less hover:text-text-default block rounded-none py-2 pl-4 text-sm no-underline transition-colors hover:no-underline',
                isActive && 'text-link-default hover:text-link-default',
            )}
            onClick={onClick}
        >
            {title}
        </a>
    </li>
);

export const ArticleAnchorNavigation: FC<ArticleAnchorNavigationProps> = ({ headings, scrollContainerRef }) => {
    const { t } = useTranslation();
    const { activeHeadingId, activateHeading } = useActiveArticleHeading(headings.map((heading) => heading.id));
    const [isBackToTopVisible, setIsBackToTopVisible] = useState(false);
    // below xl the navigation sits above the article, so it starts collapsed to keep the text on the first screen
    const [isMobileListOpen, setIsMobileListOpen] = useState(false);
    const headingListRef = useRef<HTMLUListElement>(null);
    const headingListId = useId();

    useActiveArticleLinkInView({ activeHeadingId, listRef: headingListRef, scrollContainerRef });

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
        setIsMobileListOpen(false);
        // the state has to stay, Next.js restores the page from it when the reader returns with the browser Back button
        window.history.replaceState(window.history.state, '', `#${headingId}`);
        // the collapsed list moves the article up, so the scroll starts once the new layout is rendered
        window.requestAnimationFrame(() => headingElement.scrollIntoView({ behavior: 'smooth', block: 'start' }));

        return true;
    };

    const handleAnchorLinkClick = (headingId: string) => (event: MouseEvent<HTMLAnchorElement>) => {
        if (scrollToHeading(headingId)) {
            event.preventDefault();
        }
    };

    const handleBackToTopClick = () => {
        activateHeading(ARTICLE_INTRODUCTION_ANCHOR_ID);
        window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <>
            <nav
                aria-label={t('Article content')}
                className="flex flex-col gap-3"
                data-tid={TIDs.blog_article_anchor_navigation}
            >
                <p className="font-semibold max-xl:hidden">{t('Article content')}</p>

                <Button
                    aria-controls={headingListId}
                    aria-expanded={isMobileListOpen}
                    className="font-default text-md! w-full justify-between py-2.5 xl:hidden"
                    variant="secondary"
                    onClick={() => setIsMobileListOpen(!isMobileListOpen)}
                >
                    <span>
                        {t('Article content')} <span className="font-normal">({headings.length + 1})</span>
                    </span>
                    <ArrowIcon className={twJoin('size-6 transition-transform', isMobileListOpen && 'rotate-180')} />
                </Button>

                <ul
                    ref={headingListRef}
                    id={headingListId}
                    className={twJoin(
                        'before:bg-border-less relative flex flex-col before:absolute before:inset-y-0 before:left-px before:w-px before:rounded-full',
                        !isMobileListOpen && 'max-xl:hidden',
                    )}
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
                    className="vl:bottom-5 z-floatingAction fixed right-5 bottom-[calc(5rem+env(safe-area-inset-bottom))] xl:hidden"
                    iconClassName="rotate-180"
                    size="large"
                    title={t('Back to top')}
                    onClick={handleBackToTopClick}
                />
            )}
        </>
    );
};
