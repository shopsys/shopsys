import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { TypeListedBrandFragment } from 'graphql/requests/brands/fragments/ListedBrandFragment.generated';
import { twJoin } from 'tailwind-merge';
import { AUTOCOMPLETE_ROW_TW_CLASS } from './constants';

type AutocompleteBrandLinkProps = {
    brand: TypeListedBrandFragment;
    onClick: () => void;
};

/**
 * A brand as a tile with its logo only, a brand without a logo shows its name.
 */
export const AutocompleteBrandLink: FC<AutocompleteBrandLinkProps> = ({ brand, onClick }) => (
    <li className="vl:min-w-0 shrink-0">
        <ExtendedNextLink
            data-autocomplete-item
            href={brand.slug}
            type="brand"
            className={twJoin(
                AUTOCOMPLETE_ROW_TW_CLASS,
                'border-border-less vl:h-12 vl:w-full vl:p-2 flex h-10 w-22 items-center justify-center border p-1.5',
            )}
            onClick={onClick}
        >
            {brand.mainImage ? (
                <Image
                    alt={brand.name}
                    className="h-auto max-h-full w-auto max-w-full object-contain mix-blend-multiply"
                    height={32}
                    src={brand.mainImage.url}
                    width={96}
                />
            ) : (
                <span className="font-secondary vl:text-sm vl:leading-4 line-clamp-2 min-w-0 text-center text-xs leading-3.5 font-semibold wrap-break-word">
                    {brand.name}
                </span>
            )}
        </ExtendedNextLink>
    </li>
);
