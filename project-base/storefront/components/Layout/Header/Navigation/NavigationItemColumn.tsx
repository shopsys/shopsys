import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { getLinkClassName } from 'components/Basic/Link/linkUtils';
import { TypeColumnCategoriesFragment } from 'graphql/requests/navigation/fragments/ColumnCategoriesFragment.generated';
import { PageType } from 'store/slices/createPageLoadingStateSlice';
import { twJoin } from 'tailwind-merge';

type NavigationItemColumnProps = {
    ariaLabel: string;
    columnCategories: TypeColumnCategoriesFragment[];
    skeletonType?: PageType;
    onLinkClick: () => void;
    className?: string;
};

export const NavigationItemColumn: FC<NavigationItemColumnProps> = ({
    ariaLabel,
    className,
    columnCategories,
    skeletonType,
    onLinkClick,
}) => {
    const sortedColumnCategories = [...columnCategories].sort(
        (firstColumnCategory, secondColumnCategory) =>
            firstColumnCategory.columnNumber - secondColumnCategory.columnNumber,
    );

    return (
        <ul aria-label={ariaLabel} className={twJoin('grid grid-cols-4 gap-10', className)}>
            {sortedColumnCategories.flatMap((columnCategories) =>
                columnCategories.categories.map((columnCategory, columnCategoryIndex) => {
                    const mainImageUrl = columnCategory.mainImage?.url;
                    const hasMainImage = !!mainImageUrl;

                    return (
                        <li
                            key={columnCategory.uuid}
                            // a link group: the column gets a background, so the customer sees which category the pointer is in
                            className="group/main-category rounded-control hover:bg-background-more min-w-0 p-2 transition-colors"
                            style={{
                                gridColumn: columnCategories.columnNumber,
                                gridRow: columnCategoryIndex + 1,
                            }}
                        >
                            <ExtendedNextLink
                                className={twJoin(
                                    getLinkClassName({ variant: 'navigation' }),
                                    'grid min-h-10 max-w-full items-center gap-3 font-semibold',
                                    hasMainImage ? 'grid-cols-[40px_1fr]' : 'ml-13 w-fit',
                                )}
                                href={columnCategory.slug}
                                skeletonType={skeletonType}
                                onNavigate={onLinkClick}
                            >
                                {hasMainImage && (
                                    <div className="flex size-12 w-auto items-center justify-center" aria-hidden="true">
                                        <Image
                                            alt=""
                                            className="rounded-detail h-auto max-h-full w-auto max-w-full object-contain mix-blend-multiply"
                                            height={40}
                                            width={40}
                                            src={mainImageUrl}
                                        />
                                    </div>
                                )}

                                {columnCategory.name}
                            </ExtendedNextLink>

                            {!!columnCategory.children.length && (
                                <ul aria-label={columnCategory.name} className="mt-0 ml-13 flex flex-col gap-1.5">
                                    {columnCategory.children.map((columnCategoryChild) => (
                                        <li key={columnCategoryChild.name} className="group/child-category">
                                            <ExtendedNextLink
                                                className={twJoin(
                                                    getLinkClassName({ variant: 'navigation' }),
                                                    'inline-block max-w-full self-start text-sm font-semibold',
                                                )}
                                                href={columnCategoryChild.slug}
                                                skeletonType={skeletonType}
                                                onNavigate={onLinkClick}
                                            >
                                                {columnCategoryChild.name}
                                            </ExtendedNextLink>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    );
                }),
            )}
        </ul>
    );
};
