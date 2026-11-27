import { Button } from 'components/Forms/Button/Button';
import { Popup } from 'components/Layout/Popup/Popup';
import { useSessionStore } from 'store/useSessionStore';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type RevokeMcpConnectionPopupProps = {
    clientName: string;
    revokeMcpConnectionHandler: () => void;
};

export const RevokeMcpConnectionPopup: FC<RevokeMcpConnectionPopupProps> = ({
    clientName,
    revokeMcpConnectionHandler,
}) => {
    const { t } = useTranslation();
    const closePortalContent = useSessionStore((s) => s.closePortalContent);

    return (
        <Popup
            contentClassName="overflow-y-auto"
            size="small"
            title={t('Do you really want to revoke the access of {{ name }}?', { name: clientName })}
        >
            <p className="mb-5">
                {t(
                    'The assistant will no longer be able to work with your account. You can connect it again any time.',
                )}
            </p>

            <div className="flex flex-row flex-nowrap justify-between">
                <Button variant="secondary" onClick={closePortalContent}>
                    {t('No')}
                </Button>
                <Button variant="danger" onClick={revokeMcpConnectionHandler}>
                    {t('Yes')}
                </Button>
            </div>
        </Popup>
    );
};
