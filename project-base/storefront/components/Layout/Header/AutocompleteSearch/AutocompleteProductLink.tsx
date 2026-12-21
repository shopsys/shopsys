import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Flag } from 'components/Basic/Flag/Flag';
import { VariantIcon } from 'components/Basic/Icon/VariantIcon';
import { Image } from 'components/Basic/Image/Image';
import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { ProductPrice } from 'components/Blocks/Product/ProductPrice';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { TypeProductTypeEnum } from 'graphql/types';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { onGtmProductClickEventHandler } from 'gtm/handlers/onGtmProductClickEventHandler';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { AutocompleteHighlightedText } from './AutocompleteHighlightedText';
import { AUTOCOMPLETE_MOBILE_PRODUCT_LIMIT, AUTOCOMPLETE_ROW_TW_CLASS } from './constants';

type AutocompleteProductLinkProps = {
    product: TypeCompactProductFragment;
    listIndex: number;
    gtmProductListName: GtmProductListNameType;
    highlightBadgeText?: string;
    searchQuery?: string;
    onClick: (product: TypeCompactProductFragment) => void;
};

/**
 * A product as a row: the picture, the name and the price. A main variant shows its number of variants instead of the
 * availability; a highlighted product has its badge above the name. The row reaches over the edges of its column by its
 * padding, like the rows of the other results, so the picture stays aligned with the heading.
 */
export const AutocompleteProductLink: FC<AutocompleteProductLinkProps> = ({
    product,
    listIndex,
    gtmProductListName,
    highlightBadgeText,
    searchQuery,
    onClick,
}) => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const { canSeePrices } = useAuthorization();
    const isHiddenOnMobile = listIndex >= AUTOCOMPLETE_MOBILE_PRODUCT_LIMIT;
    const isPriceShown = !(product.isMainVariant && product.isSellingDenied);

    const handleProductClick = () => {
        onGtmProductClickEventHandler(product, gtmProductListName, listIndex, url, !canSeePrices);
        onClick(product);
    };

    return (
        <li className={twJoin(isHiddenOnMobile && 'vl:block hidden')}>
            <ExtendedNextLink
                data-autocomplete-item
                href={product.slug}
                type={product.isMainVariant ? 'productMainVariant' : 'product'}
                className={twMergeCustom(AUTOCOMPLETE_ROW_TW_CLASS, 'vl:gap-3.5 -mx-2 flex items-center gap-3 p-2')}
                onClick={handleProductClick}
            >
                <span
                    aria-hidden="true"
                    className="bg-background-more flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg p-1"
                >
                    <Image
                        alt=""
                        className="h-auto max-h-full w-auto max-w-full object-contain mix-blend-multiply"
                        height={48}
                        src={product.mainImage?.url}
                        width={48}
                    />
                </span>

                <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                    {highlightBadgeText && <Flag type="highlight">{highlightBadgeText}</Flag>}

                    <span className="font-secondary vl:line-clamp-2 line-clamp-3 text-sm leading-tight font-semibold wrap-break-word">
                        <AutocompleteHighlightedText searchQuery={searchQuery} text={product.fullName} />
                    </span>

                    {product.__typename === 'MainVariant' ? (
                        <span className="text-link-default flex items-center gap-1 text-xs">
                            <VariantIcon className="size-3" fill="currentColor" />
                            {product.variantsCount} {t('variants count', { count: product.variantsCount })}
                        </span>
                    ) : (
                        <ProductAvailability
                            availability={product.availability}
                            availableStoresCount={null}
                            displayMode="compact"
                            isInquiryType={product.productType === TypeProductTypeEnum.Inquiry}
                        />
                    )}
                </div>

                {isPriceShown && (
                    <ProductPrice
                        isPriceFromVisible
                        className="vl:max-w-44 max-w-32 min-w-min shrink-0 justify-end"
                        productPrice={product.price}
                        textPriceSize="base"
                    />
                )}
            </ExtendedNextLink>
        </li>
    );
};
