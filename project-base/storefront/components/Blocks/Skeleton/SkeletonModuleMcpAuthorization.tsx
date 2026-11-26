import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonModuleMcpAuthorization: FC = () => (
    <Webline width="sm">
        <div className="mb-4 lg:mt-6">
            <SkeletonModulePageHero />
        </div>

        <VerticalStack gap="sm">
            <Skeleton className="h-76 w-full rounded-xl" />

            <div className="flex justify-center gap-3">
                <Skeleton className="h-9 w-28" />
                <Skeleton className="h-9 w-28" />
            </div>

            <div className="flex flex-col items-center gap-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
            </div>
        </VerticalStack>
    </Webline>
);
