import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import { AutocompleteColumns } from './AutocompleteColumns';
import { AUTOCOMPLETE_MOBILE_PRODUCT_LIMIT } from './constants';

const AutocompleteChipsSkeleton: FC = () => (
    <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-24" />

        <div className="vl:flex-col flex gap-2 overflow-hidden">
            {createEmptyArray(3).map((_, index) => (
                <Skeleton key={index} className="vl:h-6 vl:w-full vl:rounded-lg h-11 w-32 shrink-0 rounded-full" />
            ))}
        </div>
    </div>
);

export const AutocompleteProductsSkeleton: FC = () => (
    <div className="flex flex-col gap-4 pb-2">
        <Skeleton className="h-5 w-28" />

        {createEmptyArray(AUTOCOMPLETE_MOBILE_PRODUCT_LIMIT).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-lg" />
        ))}
    </div>
);

export const AutocompleteSideColumnSkeleton: FC = () => (
    <>
        <AutocompleteChipsSkeleton />
        <AutocompleteChipsSkeleton />
    </>
);

export const AutocompleteSkeleton: FC = () => (
    <AutocompleteColumns
        mainColumn={<AutocompleteProductsSkeleton />}
        sideColumn={<AutocompleteSideColumnSkeleton />}
    />
);
