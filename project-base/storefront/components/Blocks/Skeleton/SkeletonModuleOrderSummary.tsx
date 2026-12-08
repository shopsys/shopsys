import { Skeleton } from 'components/Basic/Skeleton/Skeleton';

/**
 * Mirrors the order summary next to the checkout steps: its heading, the expected delivery date, the items and the totals.
 */
export const SkeletonModuleOrderSummary: FC = () => (
    <div className="flex flex-col gap-2">
        <Skeleton className="mb-2 h-6 w-28" />
        <Skeleton className="h-10 rounded-card" />
        <Skeleton className="h-44 rounded-card" />
        <Skeleton className="h-32 rounded-card" />
    </div>
);
