import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { VISIBLE_SLIDER_ITEMS_AUTOCOMPLETE } from 'components/Blocks/Product/productsSliderConstants';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import { SearchResultSectionGroup } from './AutocompleteSearchPopup';

export const AutocompleteSkeleton: FC = () => {
    return (
        <div className="flex flex-col gap-5 vl:gap-6">
            <div>
                <Skeleton className="mb-2 h-7 w-24" />

                <div className="flex gap-4 overflow-hidden lg:grid lg:grid-cols-5 lg:gap-5">
                    {createEmptyArray(VISIBLE_SLIDER_ITEMS_AUTOCOMPLETE).map((_, index) => (
                        <Skeleton key={index} className="h-full min-h-62.5 min-w-34.5 rounded-card" />
                    ))}
                </div>
            </div>

            <div>
                <Skeleton className="mb-2 h-7 w-32" />

                <SearchResultSectionGroup>
                    {createEmptyArray(3).map((_, index) => (
                        <Skeleton key={index} className="h-7 w-20 rounded-full" />
                    ))}
                </SearchResultSectionGroup>
            </div>

            <div>
                <Skeleton className="mb-2 h-7 w-32" />

                <SearchResultSectionGroup>
                    {createEmptyArray(5).map((_, index) => (
                        <Skeleton key={index} className="h-7 w-20 rounded-full" />
                    ))}
                </SearchResultSectionGroup>
            </div>

            <Skeleton className="mx-auto h-9 w-32 rounded-button" />
        </div>
    );
};
