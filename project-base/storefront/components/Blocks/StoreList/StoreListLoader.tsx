import useTranslation from 'utils/i18n/useTranslationWrapper';

export const StoreListLoader: FC = () => {
    const { t } = useTranslation();

    return <div className="text-text-less mt-3 text-center text-sm">{t('Loading more stores')}</div>;
};
