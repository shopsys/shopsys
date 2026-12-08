import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { getButtonHeightClassName } from 'components/Forms/Button/buttonUtils';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { twJoin } from 'tailwind-merge';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';
import { SkeletonModuleForm } from './SkeletonModuleForm';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

// mirrors the single column LoginForm: the fields, the forgotten password link, the full width login button
// and the social network logins under the "or continue with" divider
export const SkeletonPageLogin: FC = () => (
    <>
        <SkeletonModuleBreadcrumbs count={2} />

        <Webline width="sm">
            <VerticalStack gap="sm">
                <SkeletonModulePageHero />

                <div className="flex flex-col gap-5">
                    <SkeletonModuleForm sections={[{ rows: ['field', 'field'] }]} />

                    <div className="flex flex-col gap-4">
                        <Skeleton className="h-4 w-36 self-end" />
                        <Skeleton className={twJoin('w-full rounded-button', getButtonHeightClassName('xlarge'))} />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="h-px flex-1 bg-background-accent-less" />
                        <Skeleton className="h-4 w-28" />
                        <div className="h-px flex-1 bg-background-accent-less" />
                    </div>

                    <div className="flex flex-col gap-3">
                        {createEmptyArray(3).map((_, index) => (
                            <Skeleton key={index} className="h-12 rounded-input" />
                        ))}
                    </div>
                </div>
            </VerticalStack>
        </Webline>
    </>
);
