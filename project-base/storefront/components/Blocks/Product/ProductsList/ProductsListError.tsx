import { Alert } from 'components/Basic/Alert/Alert';
import { WarningIcon } from 'components/Basic/Icon/WarningIcon';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const ProductsListError: FC = () => {
    const { t } = useTranslation();

    return (
        <div role="alert">
            <Alert icon={WarningIcon} variant="error">
                {t('Products could not be loaded. Please try again later.')}
            </Alert>
        </div>
    );
};
