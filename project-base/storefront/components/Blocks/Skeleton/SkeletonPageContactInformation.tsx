import { SkeletonModuleOrderAction } from 'components/Blocks/Skeleton/SkeletonModuleOrderAction';
import { Webline } from 'components/Layout/Webline/Webline';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { SkeletonModuleCartSteps } from './SkeletonModuleCartSteps';
import { SkeletonModuleForm } from './SkeletonModuleForm';
import { SkeletonModuleOrderSummary } from './SkeletonModuleOrderSummary';

export const SkeletonPageContactInformation: FC = () => {
    const { t } = useTranslation();

    return (
        <Webline width="xl">
            <SkeletonModuleCartSteps />

            <div className="grid vl:grid-cols-3 vl:gap-10">
                <div className="vl:col-span-2">
                    <div className="mx-auto w-full max-w-xl">
                        <SkeletonModuleForm
                            sections={[
                                { hasHeading: true, rows: ['field', ['half', 'half'], ['narrow', 'wide']] },
                                { hasHeading: true, rows: ['checkbox', 'field', ['wide', 'narrow'], 'field'] },
                                { rows: ['checkbox', 'checkbox', 'checkbox'] },
                            ]}
                        />
                        <SkeletonModuleOrderAction buttonNext={t('Submit order')} />
                    </div>
                </div>

                <div className="vl:col-span-1">
                    <SkeletonModuleOrderSummary />
                </div>
            </div>
        </Webline>
    );
};
