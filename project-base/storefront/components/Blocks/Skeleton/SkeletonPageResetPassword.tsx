import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';
import { SkeletonModuleForm } from './SkeletonModuleForm';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonPageResetPassword: FC = () => {
    const { t } = useTranslation();

    return (
        <>
            <SkeletonModuleBreadcrumbs count={2} />

            <Webline width="lg">
                <VerticalStack gap="sm">
                    <SkeletonModulePageHero />
                    <SkeletonModuleForm sections={[{ rows: ['field'] }]} submitLabel={t('Reset password')} />
                </VerticalStack>
            </Webline>
        </>
    );
};
