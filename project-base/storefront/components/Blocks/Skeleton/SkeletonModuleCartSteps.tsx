import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Fragment } from 'react';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';

/**
 * Mirrors CartSteps: three round step markers with their labels, joined by the separator lines.
 */
export const SkeletonModuleCartSteps: FC = () => (
    <div className="mx-auto flex max-w-210 items-baseline justify-between gap-2.5 px-2.5 pt-1 pb-5 md:px-0 lg:items-center xl:gap-5 xl:pt-6 xl:pb-10">
        {createEmptyArray(3).map((_, index) => (
            <Fragment key={index}>
                {index > 0 && <div className="h-0.5 flex-1 bg-background-most" />}
                <div className="flex flex-col items-center gap-2.5 lg:flex-row lg:gap-5">
                    <Skeleton className="size-11 shrink-0 rounded-full" />
                    <Skeleton className="h-4 w-16 lg:h-5 lg:w-36" />
                </div>
            </Fragment>
        ))}
    </div>
);
