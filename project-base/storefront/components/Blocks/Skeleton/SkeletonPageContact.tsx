import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { SkeletonModuleForm } from './SkeletonModuleForm';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonPageContact: FC = () => {
    const { t } = useTranslation();

    return (
        <Webline width="lg">
            <VerticalStack gap="sm">
                <SkeletonModulePageHero />
                <SkeletonModuleForm
                    sections={[{ rows: ['field', 'field', 'textarea', 'checkbox'] }]}
                    submitLabel={t('Send message')}
                />
            </VerticalStack>
        </Webline>
    );
};
