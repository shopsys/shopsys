import { Alert } from 'components/Basic/Alert/Alert';
import { WarningIcon } from 'components/Basic/Icon/WarningIcon';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const NoAvailableTransportInfo: FC = () => {
    const { t } = useTranslation();

    return (
        <Alert
            icon={WarningIcon}
            tid={TIDs.pages_order_no_available_transport_info}
            title={t('No transport is currently available')}
            variant="error"
        >
            <span className="text-text-less">
                {t(
                    'We are sorry, no transport is currently available for your order. Please contact us if you need to complete the order.',
                )}
            </span>
        </Alert>
    );
};
