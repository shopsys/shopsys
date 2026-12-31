import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Webline } from 'components/Layout/Webline/Webline';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';
import { SkeletonModuleStoreList } from './SkeletonModuleStoreList';

export const SkeletonPageStores: FC = () => (
    <>
        <SkeletonModuleBreadcrumbs count={2} />

        <Webline>
            <Skeleton className="mb-4 h-8 w-40 lg:h-10" />

            <div className="vl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] vl:grid-rows-[auto_1fr] vl:gap-x-8 grid grid-cols-1">
                <div>
                    <Skeleton className="h-12" />

                    <div className="mt-4 flex justify-between">
                        <Skeleton className="h-6 w-32" />
                        <Skeleton className="h-6 w-28" />
                    </div>
                </div>

                <Skeleton className="vl:col-start-2 vl:row-span-2 vl:row-start-1 vl:mt-0 vl:h-165 mt-2 h-56 w-full rounded-xl" />

                <SkeletonModuleStoreList />
            </div>
        </Webline>
    </>
);
