import { twMergeCustom } from 'utils/twMerge';

type AutocompleteNoResultsProps = {
    title: string;
    description: string;
};

/**
 * Nothing failed, the shop just has no match, so it is a grey band without an icon or the color of an error. Its
 * description hands over to what is below it, when there is something to offer.
 */
export const AutocompleteNoResults: FC<AutocompleteNoResultsProps> = ({ title, description, tid, className }) => (
    <div className={twMergeCustom('bg-background-more rounded-xl px-4 py-3', className)} data-tid={tid} role="status">
        <p className="font-secondary text-lg font-semibold">{title}</p>

        <p className="text-text-less mt-1 text-sm">{description}</p>
    </div>
);
