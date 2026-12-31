import { SkeletonModuleCountdown } from 'components/Blocks/Skeleton/SkeletonModuleCountdown';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useCountdown } from 'utils/useCountdown';

type CountdownProps = {
    endTime: Date | string;
};

export const Countdown: FC<CountdownProps> = ({ endTime }) => {
    const { t } = useTranslation();
    const countdown = useCountdown(endTime);

    if (countdown.isLoading) {
        return <SkeletonModuleCountdown />;
    }

    return (
        <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold">{t('Promo price expires in')}</span>
            <div className="flex items-center gap-2">
                <CountdownItem unit={t('days count', { count: Number(countdown.days) })} value={countdown.days} />
                <CountdownDivider />
                <CountdownItem unit={t('hrs count', { count: Number(countdown.hours) })} value={countdown.hours} />
                <CountdownDivider />
                <CountdownItem unit={t('mins count', { count: Number(countdown.minutes) })} value={countdown.minutes} />
                <CountdownDivider />
                <CountdownItem unit={t('secs')} value={countdown.seconds} />
            </div>
        </div>
    );
};

const CountdownItem: FC<{ value: string; unit: string }> = ({ value, unit }) => {
    return (
        <div className="rounded-control bg-background-default min-w-14 p-2 text-center shadow-md md:min-w-16">
            <div className="text-xl font-semibold md:text-2xl">{value}</div>
            <div className="text-xs">{unit}</div>
        </div>
    );
};

const CountdownDivider: FC = () => {
    return <span className="text-xl font-semibold md:text-2xl">:</span>;
};
