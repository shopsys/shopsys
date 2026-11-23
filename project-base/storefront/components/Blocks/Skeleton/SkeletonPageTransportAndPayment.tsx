import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonModuleOrderAction } from 'components/Blocks/Skeleton/SkeletonModuleOrderAction';
import { Webline } from 'components/Layout/Webline/Webline';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const SkeletonPageTransportAndPayment: FC = () => {
    const { t } = useTranslation();

    return (
        <Webline width="xl">
            <Skeleton className="vl:h-11 rounded-card mx-auto mt-1 mb-5 flex h-16 w-full max-w-210 lg:mt-6 lg:mb-10" />

            <div className="vl:grid-cols-3 vl:gap-10 grid">
                <div className="vl:col-span-2">
                    <Skeleton className="rounded-surface h-80" />

                    <SkeletonModuleOrderAction buttonNext={t('Contact information')} />
                </div>

                <div className="vl:col-span-1">
                    <Skeleton className="rounded-surface h-96" />
                </div>
            </div>
        </Webline>
    );
};
