import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonModuleOrderAction } from 'components/Blocks/Skeleton/SkeletonModuleOrderAction';
import { Webline } from 'components/Layout/Webline/Webline';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { SkeletonModuleCartSteps } from './SkeletonModuleCartSteps';
import { SkeletonModuleOrderSummary } from './SkeletonModuleOrderSummary';

export const SkeletonPageTransportAndPayment: FC = () => {
    const { t } = useTranslation();

    return (
        <Webline width="xl">
            <SkeletonModuleCartSteps />

            <div className="grid vl:grid-cols-3 vl:gap-10">
                <div className="vl:col-span-2">
                    <div className="flex flex-col gap-2">
                        <Skeleton className="mb-2 h-6 w-40" />
                        <Skeleton className="h-20 rounded-card" />
                        <Skeleton className="h-20 rounded-card" />
                    </div>
                    <SkeletonModuleOrderAction buttonNext={t('Contact information')} />
                </div>

                <div className="vl:col-span-1">
                    <SkeletonModuleOrderSummary />
                </div>
            </div>
        </Webline>
    );
};
