import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonModuleOrderAction } from 'components/Blocks/Skeleton/SkeletonModuleOrderAction';
import { Webline } from 'components/Layout/Webline/Webline';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const SkeletonPageContactInformation: FC = () => {
    const { t } = useTranslation();

    return (
        <Webline width="xl">
            <Skeleton className="vl:h-11 rounded-card mx-auto mt-1 mb-5 flex h-16 w-full max-w-210 lg:mt-6 lg:mb-10" />

            <div className="vl:grid-cols-3 vl:gap-10 grid">
                <div className="vl:col-span-2 flex flex-col gap-5">
                    <Skeleton className="rounded-surface h-80" />

                    <Skeleton className="rounded-surface h-160" />

                    <Skeleton className="rounded-card h-20" />

                    <Skeleton className="rounded-card h-32" />

                    <Skeleton className="vl:mx-20 mx-5 h-6 w-1/3" />

                    <div className="vl:mx-20 mx-5 flex flex-col gap-1">
                        <Skeleton className="h-6" />
                        <Skeleton className="h-6 w-2/3" />
                    </div>

                    <SkeletonModuleOrderAction buttonNext={t('Submit order')} />
                </div>

                <div className="vl:col-span-1">
                    <Skeleton className="rounded-card h-64" />
                </div>
            </div>
        </Webline>
    );
};
