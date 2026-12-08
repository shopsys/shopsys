import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { getButtonHeightClassName } from 'components/Forms/Button/buttonUtils';
import { twJoin } from 'tailwind-merge';

export const SkeletonModuleFilterAndSortingBar: FC = () => (
    <>
        {/* Mirrors the loaded mobile bar: the sort button and the view toggle in one row, the count is next to the heading. */}
        <div className="vl:hidden flex items-center gap-2">
            <Skeleton
                className={twJoin('rounded-button min-w-0 flex-1 sm:max-w-80', getButtonHeightClassName('large'))}
            />
            <Skeleton className="rounded-button ml-auto h-11 w-22" />
        </div>

        <div className="vl:flex hidden h-11 w-full items-center gap-5">
            <Skeleton className="rounded-detail h-5 w-24" />
            <Skeleton className="rounded-detail h-5 w-24" />
            <Skeleton className="rounded-detail h-5 w-24" />

            <Skeleton className="rounded-detail ml-auto h-4 w-20" />
            <Skeleton className="rounded-button h-9 w-18" />
        </div>
    </>
);
