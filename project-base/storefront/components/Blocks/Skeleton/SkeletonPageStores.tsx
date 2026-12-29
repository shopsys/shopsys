import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Webline } from 'components/Layout/Webline/Webline';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';

export const SkeletonPageStores: FC = () => (
    <>
        <SkeletonModuleBreadcrumbs count={2} />

        <Webline>
            <Skeleton className="mb-4 h-8 w-40 lg:h-10" />

            <div className="vl:grid-cols-2 vl:grid-rows-[auto_1fr] vl:gap-x-5 grid grid-cols-1 gap-y-2.5">
                <div>
                    <Skeleton className="h-12" />

                    <div className="mt-4 mb-1.5 flex justify-between">
                        <Skeleton className="h-6 w-32" />
                        <Skeleton className="h-6 w-28" />
                    </div>
                </div>

                <Skeleton className="vl:col-start-2 vl:row-span-2 vl:row-start-1 vl:aspect-square vl:h-auto h-64 w-full rounded-xl" />

                <div className="flex flex-col gap-2.5">
                    {createEmptyArray(5).map((_, index) => (
                        <div key={index} className="bg-skeleton-less rounded-xl px-5 py-2.5">
                            <div className="flex w-full flex-col justify-between gap-2.5 md:flex-row md:items-center">
                                <div className="flex flex-col gap-1">
                                    <Skeleton className="h-4.5 w-40 rounded-sm" />
                                    <Skeleton className="h-3 w-60 rounded-sm" />
                                </div>
                                <div className="flex items-center gap-1 pr-8 md:flex-col md:items-end">
                                    <Skeleton className="h-6 w-24 rounded-sm" />
                                    <Skeleton className="h-3 w-40 rounded-sm" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Webline>
    </>
);
