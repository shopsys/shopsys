import { CartInHeaderTile } from 'components/Layout/Header/Cart/CartInHeaderTile';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const SkeletonModuleCartInHeader: FC = () => {
    const { t } = useTranslation();

    return (
        <div className="order-3 vl:order-4 vl:flex hidden">
            <CartInHeaderTile label={t('Cart')} />
        </div>
    );
};
