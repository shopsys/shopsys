import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Webline } from 'components/Layout/Webline/Webline';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import { SkeletonModuleCartSteps } from './SkeletonModuleCartSteps';
import { SkeletonModuleProductSlider } from './SkeletonModuleProductSlider';

export const SkeletonPageCart: FC = () => (
    <>
        <Webline width="xl">
            <SkeletonModuleCartSteps />

            <div className="flex flex-col gap-4">
                {createEmptyArray(3).map((_, index) => (
                    <Skeleton key={index} className="h-60 vl:h-32 w-full rounded-card" />
                ))}
            </div>

            <div className="mt-5 vl:mt-8 flex vl:flex-row flex-col vl:justify-between gap-8">
                <Skeleton className="h-20 w-full vl:max-w-106 rounded-card" />
                <Skeleton className="h-52 w-full vl:max-w-123.75 rounded-surface" />
            </div>
        </Webline>

        <Webline>
            <SkeletonModuleProductSlider />
        </Webline>
    </>
);
