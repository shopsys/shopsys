import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import { AutocompleteColumns } from './AutocompleteColumns';

const AutocompleteEntityRowsSkeleton: FC = () => (
    <div className="vl:gap-3 flex flex-col gap-2">
        <Skeleton className="h-5 w-24" />

        <div className="vl:flex-col flex gap-2 overflow-hidden">
            {createEmptyArray(3).map((_, index) => (
                <Skeleton key={index} className="vl:h-12 vl:w-full vl:rounded-lg h-10 w-32 shrink-0 rounded-full" />
            ))}
        </div>
    </div>
);

const AutocompleteLogosSkeleton: FC = () => (
    <div className="vl:gap-3 flex flex-col gap-2">
        <Skeleton className="h-5 w-24" />

        <div className="vl:grid vl:grid-cols-3 flex gap-2 overflow-hidden">
            {createEmptyArray(3).map((_, index) => (
                <Skeleton key={index} className="vl:h-12 vl:w-full h-10 w-22 shrink-0 rounded-lg" />
            ))}
        </div>
    </div>
);

export const AutocompleteSkeleton: FC = () => (
    <AutocompleteColumns
        rightColumnOnPhone="afterFirstSection"
        leftColumn={
            <>
                <AutocompleteEntityRowsSkeleton />
                <AutocompleteLogosSkeleton />
            </>
        }
        rightColumn={
            <div className="flex flex-col gap-3">
                <Skeleton className="h-5 w-28" />

                <div className="vl:gap-2 flex flex-col gap-4">
                    {createEmptyArray(3).map((_, index) => (
                        <Skeleton key={index} className="h-18 w-full rounded-lg" />
                    ))}
                </div>
            </div>
        }
    />
);
