import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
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
            'font-secondary text-text-default flex w-full items-center text-sm no-underline transition-colors',
            variant === 'item' &&
                'rounded-control bg-background-more hover:bg-background-most hover:text-text-default focus-visible:outline-input-border-active active:bg-background-most px-3 py-2 font-semibold hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2',
            variant === 'overview' && 'text-link-default w-fit px-2 py-1 underline-offset-2 hover:underline',
            isCurrent && 'text-text-accent',
            isCurrent &&
                variant === 'item' &&
                'bg-background-accent-less hover:bg-background-accent-less hover:text-text-accent active:bg-background-accent-less',
            isCurrent && variant === 'overview' && 'font-semibold',
        )}
    >
        <span>{label}</span>
    </ExtendedNextLink>
);
