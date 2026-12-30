import { Button } from 'components/Forms/Button/Button';

type StoreListEmptyProps = {
    message: string;
    description?: string | null;
    actionText?: string;
    onActionClick?: () => void;
};

export const StoreListEmpty: FC<StoreListEmptyProps> = ({ message, description, actionText, onActionClick }) => (
    <div className="bg-background-more mt-2 flex flex-col items-center gap-1 rounded-xl px-5 py-6 text-center">
        <p className="font-secondary text-text-default text-lg/6 font-semibold wrap-anywhere">{message}</p>

        {!!description && <p className="text-text-less text-sm">{description}</p>}

        {!!actionText && (
            <Button className="mt-3" size="large" variant="secondary" onClick={onActionClick}>
                {actionText}
            </Button>
        )}
    </div>
);
