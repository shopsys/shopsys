import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonModuleCustomer } from './SkeletonModuleCustomer';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonModuleCustomerComplaintDetail: FC = () => (
    <SkeletonModuleCustomer>
        <SkeletonModulePageHero simple />

        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />

        <div className="vl:grid-cols-3 bg-skeleton-less grid grid-cols-1 gap-2.5 rounded-xl p-5 lg:grid-cols-2">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
        </div>
    </SkeletonModuleCustomer>
);
