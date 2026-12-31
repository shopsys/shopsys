import { getTextPartsByQuery } from 'utils/search/getTextPartsByQuery';

type AutocompleteHighlightedTextProps = {
    text: string;
    /**
     * Without the query, e.g. in a recommendation, the text shows as it is
     */
    searchQuery?: string;
};

export const AutocompleteHighlightedText: FC<AutocompleteHighlightedTextProps> = ({ text, searchQuery = '' }) => (
    <>
        {getTextPartsByQuery(text, searchQuery).map((part, index) =>
            part.isMatched ? (
                <mark key={index} className="bg-primary-200 rounded-sm text-inherit">
                    {part.text}
                </mark>
            ) : (
                part.text
            ),
        )}
    </>
);
