import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import type { ProductListViewModeType } from 'components/Blocks/Product/ProductsList/ProductListItem';

type SkeletonModuleProductListItemProps = {
    productListViewMode?: ProductListViewModeType;
};

export const SkeletonModuleProductListItem: FC<SkeletonModuleProductListItemProps> = ({
    productListViewMode = 'grid',
}) =>
    productListViewMode === 'list' ? (
        <div className="bg-skeleton-less grid w-full gap-4 rounded-xl p-3 sm:p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="grid min-w-0 grid-cols-[80px_minmax(0,1fr)] gap-3 sm:gap-4 xl:w-fit xl:grid-cols-[88px_minmax(0,280px)_minmax(0,280px)] xl:items-center">
                <div className="flex justify-center">
                    <Skeleton className="size-20" />
                </div>

                <div className="flex min-w-0 flex-col justify-center gap-2 xl:max-w-70">
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-4 w-4/6" />
                </div>

                <div className="col-span-2 flex flex-col gap-1 xl:col-span-1 xl:max-w-70">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/6" />
                </div>
            </div>

            <div className="flex min-w-0 flex-col items-end justify-center gap-2">
                <Skeleton className="h-7 w-24" />
                <Skeleton className="h-9 w-40 sm:w-44" />
            </div>
        </div>
    ) : (
        <SkeletonModuleProductGridListItem />
    );

const SkeletonModuleProductGridListItem: FC = () => (
    <div className="bg-skeleton-less flex h-full w-full flex-col gap-2.5 rounded-xl border border-transparent px-2.5 pt-4 pb-2.5 sm:px-5 sm:pt-4 sm:pb-5">
        <div className="-mb-2.5 flex h-6 justify-end gap-1">
            <Skeleton className="size-5" />
            <Skeleton className="size-5" />
        </div>

        <Skeleton className="h-45" />

        <Skeleton className="h-8.5 w-4/6 sm:h-4" />

        <div className="flex min-h-15 flex-col gap-1">
            <Skeleton className="h-4" />
            <Skeleton className="h-4 w-4/6" />
            <Skeleton className="h-4 w-4/6" />
        </div>

        <Skeleton className="h-7 w-20" />

        <div className="xs:min-h-15 flex min-h-10 flex-col gap-1 sm:min-h-10">
            <Skeleton className="h-4" />
            <Skeleton className="h-4 w-4/6" />
        </div>

        <Skeleton className="h-9 w-full" />
    </div>
);
