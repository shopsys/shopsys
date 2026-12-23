import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { getProductListGridTwClass } from 'components/Blocks/Product/ProductsList/productsListConstants';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';
import { SkeletonModuleProductListItem } from './SkeletonModuleProductListItem';

type SkeletonModuleWishlistProps = {
    isInCustomerAccount?: boolean;
};

export const SkeletonModuleWishlist: FC<SkeletonModuleWishlistProps> = ({ isInCustomerAccount = false }) => (
    <>
        {isInCustomerAccount ? (
            <>
                <SkeletonModulePageHero />

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <Skeleton className="h-9 sm:w-48" />
                    <Skeleton className="h-9 sm:w-32" />
                </div>

                <div className="mt-5 mb-4 flex items-center justify-between gap-2">
                    <Skeleton className="h-3 w-20 rounded-sm" />

                    <div className="flex items-center gap-1">
                        <Skeleton className="size-8" />
                        <Skeleton className="size-8" />
                    </div>
                </div>
            </>
        ) : (
            <div className="mb-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-8 w-36 lg:h-10" />
                    <Skeleton className="xs:w-30 h-9 w-10 shrink-0" />
                </div>

                <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <Skeleton className="h-3 w-20 rounded-sm" />

                    <div className="flex items-center gap-1">
                        <Skeleton className="size-8" />
                        <Skeleton className="size-8" />
                    </div>
                </div>
            </div>
        )}

        <div className={getProductListGridTwClass(isInCustomerAccount ? 'narrow' : 'default')}>
            {createEmptyArray(isInCustomerAccount ? 3 : 5).map((_, index) => (
                <SkeletonModuleProductListItem key={index} />
            ))}
        </div>
    </>
);
