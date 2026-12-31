import { ArticleAnchorNavigation } from 'components/Blocks/ArticleAnchorNavigation/ArticleAnchorNavigation';
import { BlogSignpost } from 'components/Blocks/BlogSignpost/BlogSignpost';
import { TIDs } from 'cypress/tids';
import { useBlogCategories } from 'graphql/requests/blogCategories/queries/BlogCategoriesQuery.generated';
import { type ReactNode, useRef } from 'react';
import { twJoin } from 'tailwind-merge';
import { type ArticleHeading } from 'types/articleHeading';
import { Webline } from './Webline/Webline';

type BlogLayoutProps = {
    activeCategoryUuid: string;
    heading?: ReactNode;
    headings?: ArticleHeading[];
    // an article keeps the topic navigation below its text on mobile, so the article starts on the first screen
    isSignpostBelowContentOnMobile?: boolean;
};

export const BlogLayout: FC<BlogLayoutProps> = ({
    children,
    activeCategoryUuid,
    heading,
    headings = [],
    isSignpostBelowContentOnMobile = false,
}) => {
    const [{ data: blogCategoriesData }] = useBlogCategories();
    const sidebarRef = useRef<HTMLDivElement>(null);
    const hasHeading = heading !== undefined && heading !== null;

    const blogSignpost = (
        <BlogSignpost activeItem={activeCategoryUuid} blogCategoryItems={blogCategoriesData?.blogCategories} />
    );

    return (
        <Webline className="scroll-mt-5">
            <div className="grid justify-center gap-3 md:gap-10 xl:grid-cols-[minmax(0,52.5rem)_18.75rem] xl:gap-x-16 xl:gap-y-4">
                {hasHeading && <div className="xl:col-start-1 xl:row-start-1">{heading}</div>}

                <div
                    ref={sidebarRef}
                    className={twJoin(
                        'flex w-full flex-col gap-4 md:gap-8 xl:sticky xl:top-[calc(var(--sticky-navigation-offset,0px)+0.625rem)] xl:col-start-2 xl:row-start-1 xl:max-h-[calc(100vh-var(--sticky-navigation-offset,0px)-var(--spacing-5))] xl:self-start xl:overflow-y-auto xl:overscroll-contain xl:pr-2 xl:motion-safe:scroll-smooth',
                        hasHeading && 'xl:row-span-2',
                    )}
                    data-tid={TIDs.blog_sidebar}
                >
                    <ArticleAnchorNavigation headings={headings} scrollContainerRef={sidebarRef} />

                    {isSignpostBelowContentOnMobile ? (
                        <div className="max-xl:hidden">{blogSignpost}</div>
                    ) : (
                        blogSignpost
                    )}
                </div>

                <div
                    className={twJoin(
                        'flex w-full min-w-0 flex-col gap-4 xl:col-start-1',
                        hasHeading ? 'xl:row-start-2' : 'xl:row-start-1',
                    )}
                >
                    {children}

                    {isSignpostBelowContentOnMobile && <div className="mt-6 xl:hidden">{blogSignpost}</div>}
                </div>
            </div>
        </Webline>
    );
};
