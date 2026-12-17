import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';

type SkeletonModuleRelatedBlogArticlesProps = {
    count: number;
};

export const SkeletonModuleRelatedBlogArticles: FC<SkeletonModuleRelatedBlogArticlesProps> = ({ count }) => (
    <div className="grid gap-5 md:grid-cols-2">
        {createEmptyArray(count).map((_, index) => (
            <div key={index} className="flex items-start gap-4 md:flex-col md:items-stretch">
                <Skeleton className="aspect-[510/351] w-28 shrink-0 rounded-xl md:w-full" />

                <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-2/3" />
                </div>
            </div>
        ))}
    </div>
);
