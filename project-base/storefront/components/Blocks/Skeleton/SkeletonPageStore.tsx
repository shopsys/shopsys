import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';

export const SkeletonPageStore: FC = () => (
    <>
        <SkeletonModuleBreadcrumbs count={3} />

        <VerticalStack gap="sm">
            <Webline>
                <Skeleton className="h-8 w-60 lg:h-10" />
                <Skeleton className="vl:h-6 mt-1 h-5 w-52" />
            </Webline>

            <Webline>
                <div className="vl:grid vl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] vl:items-start vl:gap-8 flex flex-col gap-7">
                    <div className="flex flex-col gap-4">
                        <Skeleton className="mt-2 h-6 w-72 max-w-full" />

                        <div className="flex flex-col gap-2">
                            {createEmptyArray(7).map((_, index) => (
                                <Skeleton key={index} className="h-5" />
                            ))}
                        </div>

                        <div className="border-border-less flex flex-col gap-3 border-t pt-4">
                            <Skeleton className="h-5 w-40" />
                            <Skeleton className="h-5 w-48" />
                            <Skeleton className="h-5 w-44" />
                        </div>
                    </div>

                    <Skeleton className="vl:h-110 h-56 w-full rounded-xl" />
                </div>
            </Webline>
        </VerticalStack>
    </>
);
