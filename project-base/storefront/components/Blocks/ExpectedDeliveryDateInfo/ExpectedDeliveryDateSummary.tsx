import { ClockIcon } from 'components/Basic/Icon/ClockIcon';
import { TIDs } from 'cypress/tids';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isEmailTransport } from 'utils/packetery';
import { twMergeCustom } from 'utils/twMerge';

type ExpectedDeliveryDateSummaryProps = {
    transportTypeCode?: string;
    expectedDeliveryDate: string | null | undefined;
    className?: string;
};

export const ExpectedDeliveryDateSummary: FC<ExpectedDeliveryDateSummaryProps> = ({
    expectedDeliveryDate,
    transportTypeCode,
    className,
}) => {
    const { t } = useTranslation();
    const { formatDate } = useFormatDate();

    if (expectedDeliveryDate === undefined || isEmailTransport(transportTypeCode)) {
        return null;
    }

    return (
        <div
            className={twMergeCustom(
                'bg-background-more font-secondary flex items-center justify-between gap-3 rounded-xl p-4 text-sm',
                className,
            )}
            data-tid={TIDs.expected_delivery_date_summary}
        >
            <span className="flex items-center gap-2 font-semibold">
                <ClockIcon className="size-5 shrink-0" />
                {t('Expected delivery date')}
            </span>

            <span className="text-right font-bold">
                {expectedDeliveryDate ? formatDate(expectedDeliveryDate) : t('The delivery date cannot be determined')}
            </span>
        </div>
    );
};
