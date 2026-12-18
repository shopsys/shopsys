import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonModuleOrderDetail: FC = () => (
    <>
        <SkeletonModulePageHero simple />

        <Skeleton className="h-21 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-22 rounded-xl" />

        <Skeleton className="h-64" />

        <div className="vl:grid-cols-3 bg-skeleton-less grid grid-cols-1 gap-2.5 rounded-xl p-5 lg:grid-cols-2">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
        </div>
    </>
);
