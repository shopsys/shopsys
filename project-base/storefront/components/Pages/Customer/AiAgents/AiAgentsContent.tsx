import { SkeletonModuleCustomerAiAgents } from 'components/Blocks/Skeleton/SkeletonModuleCustomerAiAgents';
import { Button } from 'components/Forms/Button/Button';
import { AiAgentConnection } from 'components/Pages/Customer/AiAgents/AiAgentConnection';
import { CustomerEmptyContent } from 'components/Pages/Customer/CustomerEmptyContent';
import { useRevokeMcpConnectionMutation } from 'graphql/requests/mcp/mutations/RevokeMcpConnectionMutation.generated';
import {
    TypeMcpConnectionsQuery,
    useMcpConnectionsQuery,
} from 'graphql/requests/mcp/queries/McpConnectionsQuery.generated';
import dynamic from 'next/dynamic';
import { useSessionStore } from 'store/useSessionStore';
import { useErrorHandler } from 'utils/errors/useErrorHandler';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { showSuccessMessage } from 'utils/toasts/showSuccessMessage';

const RevokeMcpConnectionPopup = dynamic(
    () =>
        import('components/Blocks/Popup/RevokeMcpConnectionPopup').then(
            (component) => component.RevokeMcpConnectionPopup,
        ),
    {
        ssr: false,
    },
);

export const AiAgentsContent: FC = () => {
    const { t } = useTranslation();
    const [{ data: mcpConnectionsData, fetching: areMcpConnectionsFetching }, refetchMcpConnections] =
        useMcpConnectionsQuery({ requestPolicy: 'network-only' });

    return (
        <div className="flex flex-col gap-5">
            {areMcpConnectionsFetching && mcpConnectionsData === undefined && <SkeletonModuleCustomerAiAgents />}

            {mcpConnectionsData?.mcpConnections.length === 0 && (
                <CustomerEmptyContent
                    description={t(
                        'Connected assistants will appear here and you can revoke their access at any time.',
                    )}
                    title={t('You have not connected any AI assistant yet')}
                />
            )}

            {!!mcpConnectionsData?.mcpConnections.length && (
                <ul className="m-0 flex list-none flex-col gap-5 p-0">
                    {mcpConnectionsData.mcpConnections.map((mcpConnection) => (
                        <AiAgentItem
                            key={mcpConnection.uuid}
                            mcpConnection={mcpConnection}
                            onRevoked={() => refetchMcpConnections({ requestPolicy: 'network-only' })}
                        />
                    ))}
                </ul>
            )}

            <AiAgentConnection />
        </div>
    );
};

type AiAgentItemProps = {
    mcpConnection: TypeMcpConnectionsQuery['mcpConnections'][number];
    onRevoked: () => void;
};

const AiAgentItem: FC<AiAgentItemProps> = ({ mcpConnection, onRevoked }) => {
    const { t } = useTranslation();
    const { formatDateAndTime } = useFormatDate();
    const handleError = useErrorHandler();
    const [{ fetching: isRevoking }, revokeMcpConnection] = useRevokeMcpConnectionMutation();
    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);
    const closePortalContent = useSessionStore((s) => s.closePortalContent);

    const revokeAccess = async () => {
        closePortalContent();

        const revokeResult = await revokeMcpConnection({ uuid: mcpConnection.uuid });

        if (revokeResult.data?.RevokeMcpConnection) {
            showSuccessMessage(t('The AI assistant no longer has access to your account'));
            onRevoked();
        }

        handleError(revokeResult.error);
    };

    const openRevokeConfirmation = () =>
        updatePortalContent(
            <RevokeMcpConnectionPopup
                clientName={mcpConnection.clientName}
                revokeMcpConnectionHandler={revokeAccess}
            />,
        );

    return (
        <li className="flex flex-col gap-4 rounded-xl bg-background-more p-4 vl:p-6 md:flex-row md:items-center">
            <div className="flex flex-col gap-1">
                <span className="h5 break-all">{mcpConnection.clientName}</span>
                <span className="text-sm text-text-less">
                    {t('Connected')}: {formatDateAndTime(mcpConnection.createdAt)}
                </span>
            </div>

            <Button
                aria-label={t('Revoke access of {{ name }}', { name: mcpConnection.clientName, ns: 'accessibility' })}
                className="md:ml-auto"
                disabled={isRevoking}
                hasDisabledLook={isRevoking}
                size="small"
                variant="secondary"
                onClick={openRevokeConfirmation}
            >
                {t('Revoke access')}
            </Button>
        </li>
    );
};
