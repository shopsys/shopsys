import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { PageType } from 'store/slices/createPageLoadingStateSlice';
import { twMergeCustom } from 'utils/twMerge';
import { AutocompleteHighlightedText } from './AutocompleteHighlightedText';
import { AUTOCOMPLETE_CHIP_TW_CLASS, AUTOCOMPLETE_ROW_TW_CLASS } from './constants';

type AutocompleteEntityLinkProps = {
    href: string;
    type: PageType;
    name: string;
    searchQuery?: string;
    /**
     * Tells the kind of the result in a row; the chips of a phone go without it, their section is named above them
     */
    Icon: SvgFC;
    onClick: () => void;
};

/**
 * A category, a brand or an article: a chip on a phone, a row with an icon from the desktop up.
 */
export const AutocompleteEntityLink: FC<AutocompleteEntityLinkProps> = ({
    href,
    type,
    name,
    searchQuery,
    Icon,
    onClick,
}) => (
    <li className="shrink-0">
        <ExtendedNextLink
            data-autocomplete-item
            className={twMergeCustom(AUTOCOMPLETE_ROW_TW_CLASS, AUTOCOMPLETE_CHIP_TW_CLASS, 'vl:items-start')}
            href={href}
            type={type}
            onClick={onClick}
        >
            <Icon aria-hidden="true" className="text-icon-less vl:block hidden size-4.5 shrink-0" />

            <span className="min-w-0">
                <AutocompleteHighlightedText searchQuery={searchQuery} text={name} />
            </span>
        </ExtendedNextLink>
    </li>
);
