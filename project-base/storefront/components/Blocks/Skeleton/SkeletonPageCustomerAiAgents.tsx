import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';
import { SkeletonModuleCustomer } from './SkeletonModuleCustomer';
import { SkeletonModuleCustomerAiAgents } from './SkeletonModuleCustomerAiAgents';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonPageCustomerAiAgents: FC = () => (
    <>
        <SkeletonModuleBreadcrumbs count={2} />

        <SkeletonModuleCustomer>
            <SkeletonModulePageHero />

            <SkeletonModuleCustomerAiAgents />

            <Skeleton className="h-36 w-full rounded-xl" />
        </SkeletonModuleCustomer>
    </>
);
