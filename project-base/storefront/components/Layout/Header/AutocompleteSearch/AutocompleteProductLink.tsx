import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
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
import { AUTOCOMPLETE_MOBILE_PRODUCT_LIMIT, AUTOCOMPLETE_ROW_TW_CLASS, AUTOCOMPLETE_TILE_TW_CLASS } from './constants';

type AutocompleteProductLinkProps = {
    product: TypeCompactProductFragment;
    listIndex: number;
    gtmProductListName: GtmProductListNameType;
    onClick: (product: TypeCompactProductFragment) => void;
};

/**
 * A product as a row: the name and the price are centered beside the picture, the price moves under the name on a
 * phone. A main variant shows its number of variants instead of the availability.
 */
export const AutocompleteProductLink: FC<AutocompleteProductLinkProps> = ({
    product,
    listIndex,
    gtmProductListName,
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
                className={twJoin(AUTOCOMPLETE_ROW_TW_CLASS, 'flex items-center pr-2')}
                onClick={handleProductClick}
            >
                <span
                    aria-hidden="true"
                    className={twJoin(AUTOCOMPLETE_TILE_TW_CLASS, 'size-18 self-start rounded-lg p-2')}
                >
                    <Image
                        alt=""
                        className="h-auto max-h-full w-auto max-w-full object-contain mix-blend-multiply"
                        height={64}
                        src={product.mainImage?.url}
                        width={64}
                    />
                </span>

                <div className="vl:flex-row vl:items-center vl:gap-4 vl:py-1.5 flex min-w-0 flex-1 flex-col gap-1">
                    <div className="vl:flex-1 flex min-w-0 flex-col gap-1">
                        <span className="font-secondary text-sm font-semibold wrap-break-word">{product.fullName}</span>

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
                            className="vl:shrink-0 vl:justify-end"
                            productPrice={product.price}
                            textPriceSize="base"
                        />
                    )}
                </div>
            </ExtendedNextLink>
        </li>
    );
};
