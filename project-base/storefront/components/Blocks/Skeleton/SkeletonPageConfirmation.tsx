import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Webline } from 'components/Layout/Webline/Webline';

import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonPageConfirmation: FC = () => (
    <Webline>
        <div className="mb-4 lg:mt-6">
            <SkeletonModulePageHero />
        </div>

        <Skeleton className="my-4 h-32 rounded-xl lg:my-10 lg:h-20" />

        <div className="vl:grid-cols-3 vl:gap-10 grid gap-4">
            <div className="vl:col-span-2 flex flex-col gap-4">
                <Skeleton className="h-44 rounded-xl" />
                <Skeleton className="h-72 rounded-xl" />
            </div>

            <div className="vl:col-span-1">
                <Skeleton className="h-72 rounded-xl" />
            </div>
        </div>
    </Webline>
);
