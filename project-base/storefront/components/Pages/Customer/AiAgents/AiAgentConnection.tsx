import { CheckmarkIcon } from 'components/Basic/Icon/CheckmarkIcon';
import { CopyIcon } from 'components/Basic/Icon/CopyIcon';
import { InfoIcon } from 'components/Basic/Icon/InfoIcon';
import { Button } from 'components/Forms/Button/Button';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { CopyToClipboardState, useCopyToClipboard } from 'utils/useCopyToClipboard';

export const AiAgentConnection: FC = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const { copyState, copyToClipboard } = useCopyToClipboard();
    const mcpServerUrl = `${url}customer-mcp`;
    const copyButtonLabels: Record<CopyToClipboardState, string> = {
        default: t('Copy'),
        copied: t('Copied'),
        failed: t('Copying failed'),
    };
    const CopyStateIcon = copyState === 'copied' ? CheckmarkIcon : CopyIcon;

    return (
        <div className="flex flex-col gap-4 rounded-xl bg-background-accent-less p-4 vl:p-6">
            <p className="flex gap-2 text-sm">
                <InfoIcon aria-hidden="true" className="size-5 shrink-0 text-icon-accent" focusable="false" />
                {t(
                    'Add this address as a custom connector (MCP server) in your AI assistant, then log in to your account.',
                )}
            </p>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <code className="min-w-0 flex-1 select-all break-all rounded-md border border-input-border-default bg-input-bg-default px-3 py-2.5 text-sm">
                    {mcpServerUrl}
                </code>

                <Button size="small" variant="secondary" onClick={() => copyToClipboard(mcpServerUrl)}>
                    <CopyStateIcon aria-hidden="true" className="size-4 shrink-0 **:stroke-2" focusable="false" />
                    {copyButtonLabels[copyState]}
                </Button>
            </div>

            <span aria-live="polite" className="sr-only">
                {copyState !== 'default' && copyButtonLabels[copyState]}
            </span>
        </div>
    );
};
