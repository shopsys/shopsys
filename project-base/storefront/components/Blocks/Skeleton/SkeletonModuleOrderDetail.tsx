import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonModuleOrderDetail: FC = () => (
    <>
        <SkeletonModulePageHero simple />

        <Skeleton className="rounded-card h-21" />
        <Skeleton className="rounded-card h-32" />
        <Skeleton className="rounded-card h-22" />

        <Skeleton className="rounded-card h-64" />

        <div className="vl:grid-cols-3 rounded-card bg-skeleton-less grid grid-cols-1 gap-2.5 p-5 lg:grid-cols-2">
            <Skeleton className="rounded-card h-44" />
            <Skeleton className="rounded-card h-44" />
            <Skeleton className="rounded-card h-44" />
        </div>
    </>
);
