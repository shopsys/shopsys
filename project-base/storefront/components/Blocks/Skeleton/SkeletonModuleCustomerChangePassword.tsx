import useTranslation from 'utils/i18n/useTranslationWrapper';
import { SkeletonModuleCustomer } from './SkeletonModuleCustomer';
import { SkeletonModuleForm } from './SkeletonModuleForm';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonModuleCustomerChangePassword: FC = () => {
    const { t } = useTranslation();

    return (
        <SkeletonModuleCustomer>
            <SkeletonModulePageHero />
            <SkeletonModuleForm sections={[{ rows: ['field', ['half', 'half']] }]} submitLabel={t('Change password')} />
        </SkeletonModuleCustomer>
    );
};
