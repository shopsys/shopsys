import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Webline } from 'components/Layout/Webline/Webline';

import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonPageConfirmation: FC = () => (
    <Webline width="xl">
        <div className="mb-4 lg:mt-6">
            <SkeletonModulePageHero />
        </div>

        <Skeleton className="rounded-card my-4 h-32 lg:my-10 lg:h-20" />

        <div className="vl:grid-cols-3 vl:gap-10 grid gap-4">
            <div className="vl:col-span-2 flex flex-col gap-4">
                <Skeleton className="rounded-card h-44" />
                <Skeleton className="rounded-surface h-72" />
            </div>

            <div className="vl:col-span-1">
                <Skeleton className="rounded-surface h-72" />
            </div>
        </div>
    </Webline>
);
