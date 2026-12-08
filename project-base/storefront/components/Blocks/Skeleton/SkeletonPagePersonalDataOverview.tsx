import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { getButtonHeightClassName } from 'components/Forms/Button/buttonUtils';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { twJoin } from 'tailwind-merge';
import { SkeletonModuleCustomerComplaints } from './SkeletonModuleCustomerComplaints';
import { SkeletonModuleCustomerOrders } from './SkeletonModuleCustomerOrders';

export const SkeletonPagePersonalDataOverview: FC = () => (
    <Webline>
        <VerticalStack gap="sm">
            <Skeleton className="h-8 w-72 lg:h-10" />
            <Skeleton className={twJoin('rounded-button w-36', getButtonHeightClassName('medium'))} />

            <Skeleton className="h-8 w-72 lg:h-10" />
            <SkeletonModuleCustomerOrders />

            <Skeleton className="h-8 w-72 lg:h-10" />
            <SkeletonModuleCustomerComplaints />
        </VerticalStack>
    </Webline>
);
