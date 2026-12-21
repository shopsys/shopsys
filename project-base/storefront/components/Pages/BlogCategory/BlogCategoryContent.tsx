import { DeferredLastVisitedProducts } from 'components/Blocks/Product/LastVisitedProducts/DeferredLastVisitedProducts';
import { BlogLayout } from 'components/Layout/BlogLayout';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { DEFAULT_BLOG_PAGE_SIZE } from 'config/constants';
import { TypeBlogCategoryDetailFragment } from 'graphql/requests/blogCategories/fragments/BlogCategoryDetailFragment.generated';
import { useRef } from 'react';
import { getImageAlt } from 'utils/imageAltText';
import { useHeadingWithPagination } from 'utils/seo/useHeadingWithPagination';
import { BlogCategoryArticlesWrapper } from './BlogCategoryArticlesWrapper';
import { BlogCategoryEmptyState } from './BlogCategoryEmptyState';
import { BlogCategoryHeader } from './BlogCategoryHeader';

type BlogCategoryContentProps = {
    blogCategory: TypeBlogCategoryDetailFragment;
};

export const BlogCategoryContent: FC<BlogCategoryContentProps> = ({ blogCategory }) => {
    const paginationScrollTargetRef = useRef<HTMLDivElement>(null);

    const heading = useHeadingWithPagination(
        blogCategory.seo.h1 || blogCategory.name,
        blogCategory.articlesTotalCount,
        DEFAULT_BLOG_PAGE_SIZE,
    );

    return (
        <VerticalStack gap="lg">
            <BlogCategoryHeader
                description={blogCategory.description}
                heading={heading}
                image={blogCategory.mainImage}
                imageAlt={getImageAlt(blogCategory.mainImage?.name, blogCategory.name)}
            />

            {/* without articles the category list beside them would only push the next step aside */}
            {blogCategory.articlesTotalCount ? (
                <BlogLayout activeCategoryUuid={blogCategory.uuid}>
                    <BlogCategoryArticlesWrapper
                        blogCategoryTotalCount={blogCategory.articlesTotalCount}
                        paginationScrollTargetRef={paginationScrollTargetRef}
                        uuid={blogCategory.uuid}
                    />
                </BlogLayout>
            ) : (
                <Webline>
                    <BlogCategoryEmptyState />
                </Webline>
            )}

            <DeferredLastVisitedProducts />
        </VerticalStack>
    );
};
