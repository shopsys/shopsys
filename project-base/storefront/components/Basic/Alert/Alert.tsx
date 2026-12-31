import { CloseIcon } from 'components/Basic/Icon/CloseIcon';
import { IconButton } from 'components/Forms/Button/IconButton';
import { ReactNode } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

export type AlertVariant = 'error' | 'info' | 'success' | 'warning';

type AlertProps = {
    icon?: React.ElementType;
    title?: ReactNode;
    variant: AlertVariant;
    tid?: string;
    role?: 'alert' | 'status';
    children?: ReactNode;
    onClose?: () => void;
    closeButtonTid?: string;
};

export const Alert: FC<AlertProps> = ({
    icon: Icon,
    title,
    variant,
    tid,
    role,
    children,
    className,
    onClose,
    closeButtonTid,
}) => {
    const { t } = useTranslation();

    const alertVariantClasses: Record<AlertVariant, string> = {
        error: 'border-alert-border-error bg-alert-bg-error text-alert-text-error',
        info: 'border-alert-border-info bg-alert-bg-info text-alert-text-info',
        success: 'border-alert-border-success bg-alert-bg-success text-alert-text-success',
        warning: 'border-alert-border-warning bg-alert-bg-warning text-alert-text-warning',
    };
    const iconVariantClasses: Record<AlertVariant, string> = {
        error: 'text-alert-icon-error',
        info: 'text-alert-icon-info',
        success: 'text-alert-icon-success',
        warning: 'text-alert-icon-warning',
    };

    return (
        <div
            className={twMergeCustom(
                'rounded-card flex w-full items-start gap-3 border-1 p-4 text-left text-sm sm:p-5',
                alertVariantClasses[variant],
                className,
            )}
            data-tid={tid}
            role={role}
        >
            {/* the 24px icon of boxed messages, centered on the first 20px line of the text without a badge around it */}
            {Icon && (
                <Icon
                    aria-hidden="true"
                    className={twMergeCustom('-my-0.5 size-6 shrink-0', iconVariantClasses[variant])}
                    focusable="false"
                />
            )}

            <div className="flex flex-col gap-1">
                {title && <span className="font-semibold">{title}</span>}
                {children}
            </div>

            {onClose && (
                <IconButton
                    className="ml-auto shrink-0"
                    Icon={CloseIcon}
                    shape="rounded"
                    size="small"
                    tid={closeButtonTid}
                    title={t('Close')}
                    variant="ghost"
                    onClick={onClose}
                />
            )}
        </div>
    );
};
