import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonModuleCustomer } from './SkeletonModuleCustomer';
import { SkeletonModuleCustomerComplaints } from './SkeletonModuleCustomerComplaints';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonModuleCustomerComplaintList: FC = () => (
    <SkeletonModuleCustomer>
        <SkeletonModulePageHero />

        <div className="flex justify-center gap-2">
            <Skeleton className="rounded-button h-9 w-36" />
            <Skeleton className="rounded-button h-9 w-36" />
        </div>

        <div className="rounded-card bg-skeleton-less p-4">
            <div className="vl:grid-cols-2 grid gap-3 xl:grid-cols-[2fr_1fr_1fr]">
                <Skeleton className="rounded-input h-14" />
                <Skeleton className="rounded-input h-14" />
                <Skeleton className="rounded-input h-14" />
            </div>
        </div>

        <div className="flex min-w-0 flex-1 gap-3 overflow-hidden">
            <Skeleton className="vl:w-28 rounded-tag h-8 w-20 shrink-0" />
            <Skeleton className="vl:w-32 rounded-tag h-8 w-16 shrink-0" />
            <Skeleton className="vl:w-40 rounded-tag h-8 w-20 shrink-0" />
        </div>

        <SkeletonModuleCustomerComplaints />
    </SkeletonModuleCustomer>
);
