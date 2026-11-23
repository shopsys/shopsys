import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonModuleCustomer } from './SkeletonModuleCustomer';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonModuleCustomerComplaintNew: FC = () => (
    <SkeletonModuleCustomer>
        <SkeletonModulePageHero />

        <Skeleton className="rounded-input h-12" />

        <Skeleton className="rounded-card h-32" />
        <Skeleton className="rounded-card h-32" />
        <Skeleton className="rounded-card h-32" />
    </SkeletonModuleCustomer>
);
