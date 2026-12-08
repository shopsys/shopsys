import useTranslation from 'utils/i18n/useTranslationWrapper';
import { SkeletonModuleCustomer } from './SkeletonModuleCustomer';
import { SkeletonModuleForm } from './SkeletonModuleForm';
import { SkeletonModulePageHero } from './SkeletonModulePageHero';

export const SkeletonModuleCustomerEditProfile: FC = () => {
    const { t } = useTranslation();

    return (
        <SkeletonModuleCustomer>
            <SkeletonModulePageHero />
            <SkeletonModuleForm
                submitLabel={t('Save profile')}
                sections={[
                    { hasHeading: true, rows: ['field', ['half', 'half'], ['narrow', 'wide']] },
                    { hasHeading: true, rows: ['field', ['wide', 'narrow'], 'field'] },
                    { hasHeading: true, rows: ['card'] },
                    { rows: ['checkbox'] },
                ]}
            />
        </SkeletonModuleCustomer>
    );
};
