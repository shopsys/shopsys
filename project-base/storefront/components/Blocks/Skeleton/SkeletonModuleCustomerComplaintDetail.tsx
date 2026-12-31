import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonModuleCustomer } from './SkeletonModuleCustomer';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonModuleCustomerComplaintDetail: FC = () => (
    <SkeletonModuleCustomer>
        <SkeletonModulePageHero simple />

        <Skeleton className="rounded-card h-20" />
        <Skeleton className="rounded-card h-56" />

        <div className="vl:grid-cols-3 rounded-card bg-skeleton-less grid grid-cols-1 gap-2.5 p-5 lg:grid-cols-2">
            <Skeleton className="rounded-card h-44" />
            <Skeleton className="rounded-card h-44" />
        </div>
    </SkeletonModuleCustomer>
);
