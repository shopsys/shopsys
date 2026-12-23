type StoreListEmptyProps = {
    message: string;
    description: string;
};

export const StoreListEmpty: FC<StoreListEmptyProps> = ({ message, description }) => (
    <div className="rounded-card bg-background-more mt-2.5 flex flex-col items-center justify-center p-5 text-center">
        <p className="font-secondary text-text-default text-lg font-semibold">{message}</p>
        <p className="text-text-less text-sm">{description}</p>
    </div>
);
