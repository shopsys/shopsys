import { TIDs } from 'cypress/tids';

type StoreListErrorProps = {
    message: string;
};

export const StoreListError: FC<StoreListErrorProps> = ({ message }) => (
    <div
        className="border-toast-border-error bg-toast-bg-error text-toast-text-error mt-2.5 rounded-md border px-4 py-3 text-sm"
        data-tid={TIDs.store_list_error}
        role="alert"
    >
        {message}
    </div>
);
