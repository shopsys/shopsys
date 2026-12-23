import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';

export const SkeletonPageStore: FC = () => (
    <>
        <SkeletonModuleBreadcrumbs count={3} />

        <Webline>
            <div className="mb-5 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-5">
                <Skeleton className="h-8 w-40 lg:h-10" />
                <Skeleton className="rounded-detail h-5 w-20" />
            </div>

            <div className="flex w-full flex-col gap-5 lg:flex-row">
                <div className="w-full lg:basis-1/2">
                    <VerticalStack gap="md">
                        <Skeleton className="h-11" />

                        <div className="flex flex-col gap-2">
                            <Skeleton className="h-6 w-40" />
                            <Skeleton className="h-6 w-60" />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Skeleton className="h-6 w-44" />
                            <Skeleton className="h-6 w-40" />
                            <Skeleton className="h-6 w-32" />
                            <Skeleton className="h-6 w-40" />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Skeleton className="h-6" />
                            <Skeleton className="h-6" />
                            <Skeleton className="h-6 w-5/6" />
                            <Skeleton className="h-6 w-4/6" />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Skeleton className="h-6 w-40" />
                            <Skeleton className="h-6 w-60" />
                        </div>

                        <Skeleton className="rounded-card h-80" />
                    </VerticalStack>
                </div>

                <div className="basis-1/2">
                    <div className="rounded-card bg-skeleton-less flex aspect-square w-full p-5">
                        <Skeleton className="rounded-card h-full w-full" />
                    </div>
                </div>
            </div>

            <div className="vl:gap-8 max-vl:grid-flow-col mt-8 grid snap-x snap-mandatory gap-4 overflow-y-hidden overscroll-x-contain max-lg:overflow-x-auto lg:flex lg:flex-wrap">
                {createEmptyArray(3).map((_, index) => (
                    <Skeleton key={index} className="rounded-card m-0.5 flex h-47.5 w-70" />
                ))}
            </div>
        </Webline>
    </>
);
