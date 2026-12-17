import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { ListedBlogCategoryRecursiveType } from 'types/blogCategory';
import { twMergeCustom } from 'utils/twMerge';
import { BlogSignpostCategoryLink } from './BlogSignpostCategoryLink';
import { getBlogSignpostPanelId } from './blogSignpostUtils';

type BlogSignpostItemProps = {
    activeItem: string;
    blogCategory: ListedBlogCategoryRecursiveType;
    activeArticleCategoryPathUuids: string[];
    panelIdPrefix: string;
    onPanelChange: (uuid: string) => void;
};

export const BlogSignpostItem: FC<BlogSignpostItemProps> = ({
    blogCategory,
    activeItem,
    activeArticleCategoryPathUuids,
    panelIdPrefix,
    onPanelChange,
}) => {
    const hasChildren = !!blogCategory.children?.length;
    const isCurrent = blogCategory.uuid === activeItem;
    const isInActivePath = activeArticleCategoryPathUuids.includes(blogCategory.uuid);

    return (
        <>
            {hasChildren ? (
                <button
                    aria-controls={getBlogSignpostPanelId(panelIdPrefix, blogCategory.uuid)}
                    className={twMergeCustom(
                        'group bg-background-more font-secondary text-text-default hover:bg-background-most focus-visible:outline-input-border-active active:bg-background-most flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                        isInActivePath &&
                            'bg-background-accent-less text-link-default hover:bg-background-accent-less active:bg-background-accent-less',
                    )}
                    type="button"
                    onClick={() => onPanelChange(blogCategory.uuid)}
                >
                    <span>{blogCategory.name}</span>
                    <ArrowIcon
                        className={twMergeCustom(
                            'text-text-less size-4 shrink-0 -rotate-90 transition-transform group-hover:translate-x-0.5',
                            isInActivePath && 'text-link',
                        )}
                    />
                </button>
            ) : (
                <BlogSignpostCategoryLink blogCategory={blogCategory} isCurrent={isCurrent} variant="item" />
            )}
        </>
    );
};
