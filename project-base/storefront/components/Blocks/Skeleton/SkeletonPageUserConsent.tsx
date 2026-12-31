import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { getButtonHeightClassName } from 'components/Forms/Button/buttonUtils';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { twJoin } from 'tailwind-merge';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonPageUserConsent: FC = () => (
    <>
        <SkeletonModuleBreadcrumbs count={2} />

        <Webline width="lg">
            <VerticalStack gap="sm">
                <SkeletonModulePageHero />

                <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
                    <div className="divide-border-less rounded-card border-border-less bg-background-more divide-y overflow-hidden border">
                        {[0, 1, 2].map((index) => (
                            <div className="flex min-h-16 items-center justify-between gap-4 px-4 py-3" key={index}>
                                <Skeleton className="h-5 w-32" />

                                <Skeleton className="h-6 w-11 rounded-full" />
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                        <Skeleton
                            className={twJoin('rounded-button w-full sm:w-24', getButtonHeightClassName('medium'))}
                        />
                        <Skeleton
                            className={twJoin('rounded-button w-full sm:w-24', getButtonHeightClassName('medium'))}
                        />
                        <Skeleton
                            className={twJoin('rounded-button w-full sm:w-24', getButtonHeightClassName('medium'))}
                        />
                    </div>
                </div>
            </VerticalStack>
        </Webline>
    </>
);
