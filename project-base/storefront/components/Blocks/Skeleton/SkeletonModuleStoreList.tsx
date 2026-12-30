import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';

type SkeletonModuleStoreListProps = {
    hasPickupDay?: boolean;
};

export const SkeletonModuleStoreList: FC<SkeletonModuleStoreListProps> = ({ hasPickupDay = false }) => (
    <div className="mt-2 flex flex-col gap-2">
        {createEmptyArray(5).map((_, index) => (
            <div
                key={index}
                className="bg-skeleton-less vl:px-5 flex flex-col gap-1 rounded-xl border border-transparent px-4 py-3"
            >
                <Skeleton className="h-5 w-28 rounded-sm" />
                <Skeleton className="h-4 w-52 max-w-full rounded-sm" />
                {hasPickupDay && <Skeleton className="h-4 w-36 rounded-sm" />}

                <div className="mt-1 flex gap-2">
                    <Skeleton className="h-5 w-16 rounded-sm" />
                    <Skeleton className="h-5 w-40 rounded-sm" />
                </div>
            </div>
        ))}
    </div>
);
