import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';

const SkeletonFilterCheckboxRow: FC = () => (
    <div className="flex items-center gap-2">
        <Skeleton className="rounded-checkbox size-5 shrink-0" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="ml-auto h-4 w-6" />
    </div>
);

const SkeletonFilterGroup: FC = ({ children }) => (
    <div className="flex flex-col gap-3 py-4">
        <Skeleton className="mb-1 h-3 w-14" />
        {children}
    </div>
);

/**
 * Mirrors the desktop filter sidebar: a plain divided list that starts with the in stock filter row,
 * then the price range and the groups of checkboxes.
 */
export const SkeletonModuleFilterPanel: FC = () => (
    <div className="vl:flex divide-border-less hidden w-56.75 flex-col divide-y">
        <div className="pb-4">
            <SkeletonFilterCheckboxRow />
        </div>

        <SkeletonFilterGroup>
            <Skeleton className="h-1.5 rounded-full" />
            <div className="grid grid-cols-2 gap-1">
                <Skeleton className="rounded-input h-14" />
                <Skeleton className="rounded-input h-14" />
            </div>
        </SkeletonFilterGroup>

        {createEmptyArray(2).map((_, groupIndex) => (
            <SkeletonFilterGroup key={groupIndex}>
                {createEmptyArray(5).map((_, rowIndex) => (
                    <SkeletonFilterCheckboxRow key={rowIndex} />
                ))}
            </SkeletonFilterGroup>
        ))}
    </div>
);
