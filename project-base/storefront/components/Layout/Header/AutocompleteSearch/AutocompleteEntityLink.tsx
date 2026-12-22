import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { TypeImageFragment } from 'graphql/requests/images/fragments/ImageFragment.generated';
import { PageType } from 'store/slices/createPageLoadingStateSlice';
import { twJoin } from 'tailwind-merge';
import { twMergeCustom } from 'utils/twMerge';
import { AUTOCOMPLETE_ROW_TW_CLASS, AUTOCOMPLETE_TILE_TW_CLASS } from './constants';

type AutocompleteEntityLinkProps = {
    href: string;
    type: PageType;
    name: string;
    image?: TypeImageFragment | null;
    /**
     * A photo is cropped to a square and has rounded corners as in the blog, other pictures are shown uncropped
     */
    isPhoto?: boolean;
    /**
     * The icon shown in place of the picture when there is no image
     */
    fallback: React.ReactNode;
    onClick: () => void;
};

/**
 * A category or an article: a chip on a phone, a row with the picture from the desktop up.
 */
export const AutocompleteEntityLink: FC<AutocompleteEntityLinkProps> = ({
    href,
    type,
    name,
    image,
    isPhoto,
    fallback,
    onClick,
}) => (
    <li className="shrink-0">
        <ExtendedNextLink
            data-autocomplete-item
            href={href}
            type={type}
            className={twMergeCustom(
                AUTOCOMPLETE_ROW_TW_CLASS,
                'font-secondary bg-background-more flex items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-sm font-semibold whitespace-nowrap',
                // a chip is grey already, so it darkens one step more than a row
                'hover:bg-background-most focus-visible:bg-background-most',
                'vl:gap-0 vl:rounded-lg vl:bg-transparent vl:py-0 vl:pr-2 vl:pl-0 vl:whitespace-normal',
                'vl:hover:bg-background-more vl:focus-visible:bg-background-more',
            )}
            onClick={onClick}
        >
            <span
                aria-hidden="true"
                className={twJoin(
                    AUTOCOMPLETE_TILE_TW_CLASS,
                    'text-text-less vl:size-14 vl:rounded-lg vl:p-2 size-7 rounded-full p-0.5',
                )}
            >
                {image ? (
                    <Image
                        alt=""
                        height={40}
                        src={image.url}
                        width={isPhoto ? 64 : 40}
                        className={
                            isPhoto
                                ? 'vl:rounded-md size-full rounded-full object-cover'
                                : 'h-auto max-h-full w-auto max-w-full object-contain mix-blend-multiply'
                        }
                    />
                ) : (
                    fallback
                )}
            </span>

            {name}
        </ExtendedNextLink>
    </li>
);
