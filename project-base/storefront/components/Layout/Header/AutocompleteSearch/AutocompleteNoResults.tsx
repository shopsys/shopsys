type AutocompleteNoResultsProps = {
    title: string;
    description: string;
    /**
     * Shown beside the text
     */
    action?: React.ReactNode;
};

/**
 * Nothing failed, the shop just has no match, so it is a grey band without an icon or the color of an error. Its
 * description hands over to what is below it, when there is something to offer.
 */
export const AutocompleteNoResults: FC<AutocompleteNoResultsProps> = ({ title, description, action, tid }) => (
    <div className="bg-background-more flex items-center justify-between gap-5 rounded-xl px-4 py-3">
        <div className="min-w-0" data-tid={tid} role="status">
            <p className="font-secondary font-semibold wrap-break-word">{title}</p>

            <p className="text-text-less mt-0.5 text-sm">{description}</p>
        </div>

        {action}
    </div>
);
