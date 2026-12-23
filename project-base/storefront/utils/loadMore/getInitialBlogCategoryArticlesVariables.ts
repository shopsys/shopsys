import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { DEFAULT_BLOG_PAGE_SIZE } from 'config/constants';
import { TypeBlogCategoryArticlesVariables } from 'graphql/requests/blogCategories/queries/BlogCategoryArticlesQuery.generated';
import { calculatePageSize } from './calculatePageSize';

/**
 * Articles displayed right after opening a blog category. Shared by the component and the server-side prefetch,
 * the prefetched articles are used only when the variables match
 */
export const getInitialBlogCategoryArticlesVariables = (
    uuid: string,
    page: number,
    loadMore: number,
): TypeBlogCategoryArticlesVariables => ({
    uuid,
    endCursor: getEndCursor(page, 0, DEFAULT_BLOG_PAGE_SIZE),
    pageSize: calculatePageSize(loadMore, DEFAULT_BLOG_PAGE_SIZE),
});
