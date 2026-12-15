import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';
import { SkeletonModuleForm } from './SkeletonModuleForm';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonPageRegistration: FC = () => {
    const { t } = useTranslation();

    return (
        <>
            <SkeletonModuleBreadcrumbs count={2} />

            <Webline width="lg">
                <VerticalStack gap="sm">
                    <SkeletonModulePageHero />
                    <SkeletonModuleForm
                        submitLabel={t('Sign up')}
                        sections={[
                            { hasHeading: true, rows: ['field', ['half', 'half'], ['narrow', 'wide']] },
                            { hasHeading: true, rows: [['half', 'half']] },
                            { hasHeading: true, rows: ['checkbox', 'field', ['wide', 'narrow'], 'field'] },
                            { rows: ['checkbox', 'checkbox'] },
                        ]}
                    />
                </VerticalStack>
            </Webline>
        </>
    );
};
