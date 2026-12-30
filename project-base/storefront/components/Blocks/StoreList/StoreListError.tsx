import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type StoreListErrorProps = {
    message: string;
    onRetryClick?: () => void;
};

export const StoreListError: FC<StoreListErrorProps> = ({ message, onRetryClick }) => {
    const { t } = useTranslation();

    return (
        <div
            className="border-toast-border-error bg-toast-bg-error text-toast-text-error mt-2 flex min-h-15 items-center justify-between gap-4 rounded-md border py-2 pr-2 pl-4 text-sm"
            data-tid={TIDs.store_list_error}
            role="alert"
        >
            {message}

            {onRetryClick !== undefined && (
                <button
                    className="font-secondary shrink-0 cursor-pointer rounded-sm p-3 font-semibold underline hover:no-underline"
                    type="button"
                    onClick={onRetryClick}
                >
                    {t('Try again')}
                </button>
            )}
        </div>
    );
};
