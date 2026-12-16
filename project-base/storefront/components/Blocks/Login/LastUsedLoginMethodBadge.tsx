import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const LastUsedLoginMethodBadge: FC = () => {
    const { t } = useTranslation();

    return (
        <span
            data-tid={TIDs.last_used_login_method_badge}
            className="z-above bg-background-accent font-secondary text-text-inverted absolute -top-2.5 right-2 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-xs font-semibold text-nowrap"
        >
            {t('Last used')}
        </span>
    );
};
