import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { CURRENT_NAVIGATION_LINK_CLASS_NAME, getLinkClassName } from 'components/Basic/Link/linkUtils';
import { ListedBlogCategoryRecursiveType } from 'types/blogCategory';
import { twMergeCustom } from 'utils/twMerge';

type BlogSignpostCategoryLinkProps = {
    blogCategory: ListedBlogCategoryRecursiveType;
    isCurrent: boolean;
    label?: string;
    variant: 'item' | 'overview';
};

export const BlogSignpostCategoryLink: FC<BlogSignpostCategoryLinkProps> = ({
    blogCategory,
    isCurrent,
    label = blogCategory.name,
    variant,
}) => (
    <ExtendedNextLink
        aria-current={isCurrent ? 'page' : undefined}
        href={blogCategory.link}
        type="blogCategory"
        className={twMergeCustom(
            'flex w-full items-center text-sm text-text-default no-underline transition-colors',
            variant === 'item' &&
                'rounded-control bg-background-more px-3 py-2 font-semibold hover:bg-background-most hover:text-text-default hover:no-underline focus-visible:outline-2 focus-visible:outline-input-border-active focus-visible:outline-offset-2 active:bg-background-most',
            // a navigation link in the accent tone, like the breadcrumbs
            variant === 'overview' && [getLinkClassName({ variant: 'navigation', tone: 'accent' }), 'w-fit px-2 py-1'],
            isCurrent && 'text-text-accent',
            isCurrent &&
                variant === 'item' &&
                'bg-background-accent-less hover:bg-background-accent-less hover:text-text-accent active:bg-background-accent-less',
            isCurrent && variant === 'overview' && CURRENT_NAVIGATION_LINK_CLASS_NAME,
        )}
    >
        <span>{label}</span>
    </ExtendedNextLink>
);
