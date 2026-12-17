import { ClockIcon } from 'components/Basic/Icon/ClockIcon';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type ArticleReadingTimeProps = {
    readingTime: number;
    className?: string;
    hasIcon?: boolean;
};

export const ArticleReadingTime: FC<ArticleReadingTimeProps> = ({ readingTime, className, hasIcon = true }) => {
    const { t } = useTranslation();

    if (readingTime <= 0) {
        return null;
    }

    return (
        <span className={twJoin('flex items-center gap-1 text-sm text-text-less', className)}>
            {hasIcon && <ClockIcon className="size-4" />}
            {t('{{ count }} min read', { count: readingTime })}
        </span>
    );
};
